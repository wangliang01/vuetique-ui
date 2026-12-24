import { computed, onBeforeUnmount, ref, type ComputedRef } from 'vue'
import type { FormFieldContext } from '@vuetique/core'
import type { FormContext, FormRule } from './formContext'

/**
 * 滑杆共享逻辑（对齐 Vuetify 3.6.13 的 useSteps / useSlider / VSliderThumb 键盘处理）。
 *
 * VtSlider 与 VtRangeSlider 共用这里的步长换算、刻度解析、位置换算与拖动交互，
 * 保证两个组件的语义一致（Vuetify 里它们也共用 useSteps / useSlider）。
 */

/** 刻度：值 + 值在区间中的位置（0-100）+ 可选文案 */
export interface SliderTick {
  value: number
  position: number
  label?: string
}

/** 与 Vuetify getDecimals 一致：数值的小数位数 */
export function getSliderDecimals(value: number): number {
  const trimmed = String(value).trim()
  return trimmed.includes('.') ? trimmed.length - trimmed.indexOf('.') - 1 : 0
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/** 值在区间中的位置（百分比，0-100） */
export function sliderPosition(value: number, min: number, max: number): number {
  const percentage = ((value - min) / (max - min)) * 100
  return clamp(Number.isNaN(percentage) ? 0 : percentage, 0, 100)
}

export interface SliderSteps {
  min: ComputedRef<number>
  max: ComputedRef<number>
  step: ComputedRef<number>
  decimals: ComputedRef<number>
  /**
   * Vuetify roundValue：先夹进 [min, max]，再按 step 取整（保留 min 的偏移量），
   * 最后按 decimals 收敛精度；step 为 0 时不做取整。
   */
  roundValue: (value: number) => number
}

export function useSliderSteps(get: {
  min: () => number | string
  max: () => number | string
  step: () => number | string
}): SliderSteps {
  const min = computed(() => parseFloat(String(get.min())))
  const max = computed(() => parseFloat(String(get.max())))
  const step = computed(() => (Number(get.step()) > 0 ? parseFloat(String(get.step())) : 0))
  const decimals = computed(() =>
    Math.max(getSliderDecimals(step.value), getSliderDecimals(min.value))
  )

  function roundValue(value: number): number {
    const parsed = parseFloat(String(value))
    if (!Number.isFinite(parsed)) return min.value
    if (step.value <= 0) return clamp(parsed, min.value, max.value)
    const clamped = clamp(parsed, min.value, max.value)
    const offset = min.value % step.value
    const newValue = Math.round((clamped - offset) / step.value) * step.value + offset
    return parseFloat(Math.min(newValue, max.value).toFixed(decimals.value))
  }

  return { min, max, step, decimals, roundValue }
}

export interface SliderTicksOptions {
  /** 是否渲染刻度 */
  showTicks: () => boolean
  /** 自定义刻度：数组或 { 值: 文案 } */
  ticks: () => number[] | Record<string, string> | undefined
  min: () => number
  max: () => number
  step: () => number
  position: (value: number) => number
}

/** 刻度解析：与 Vuetify parsedTicks 一致（未传 ticks 时按 step 均分） */
export function useSliderTicks(options: SliderTicksOptions): {
  parsedTicks: ComputedRef<SliderTick[]>
  hasLabels: ComputedRef<boolean>
} {
  const parsedTicks = computed<SliderTick[]>(() => {
    if (!options.showTicks()) return []
    const min = options.min()
    const max = options.max()
    const step = options.step()
    const ticks = options.ticks()
    if (!ticks) {
      const numTicks = (max - min) / step
      if (!Number.isFinite(numTicks)) return []
      return Array.from({ length: numTicks + 1 }, (_, index) => {
        const value = min + index * step
        return { value, position: options.position(value) }
      })
    }
    if (Array.isArray(ticks)) {
      return ticks.map((value) => ({
        value,
        position: options.position(value),
        label: String(value)
      }))
    }
    return Object.keys(ticks).map((key) => {
      const value = parseFloat(key)
      return { value, position: options.position(value), label: ticks[key] }
    })
  })

  const hasLabels = computed(() => parsedTicks.value.some((tick) => Boolean(tick.label)))
  return { parsedTicks, hasLabels }
}

/**
 * 校验（VtSlider / VtRangeSlider 共用）：
 *   - rules 与 VtForm / VtFormField 协作，错误交给字段外壳展示
 *   - validateOn 支持 input / blur / lazy（lazy 表示首次交互前不校验）
 */
export function useSliderValidation<T>(options: {
  rules: () => FormRule[]
  validateOn: () => string | undefined
  maxErrors: () => number | string
  error: () => boolean | undefined
  value: () => T
  field?: FormFieldContext
  form?: FormContext
  componentName: string
}) {
  const isPristine = ref(true)
  const internalErrorMessages = ref<string[]>([])

  const flags = computed(() => {
    let raw = options.validateOn() ?? options.form?.validateOn.value ?? 'input'
    raw = raw || 'input'
    const value = raw === 'lazy' ? 'input lazy' : raw
    const set = new Set(value.split(' '))
    return {
      blur: set.has('blur') || set.has('input'),
      input: set.has('input'),
      lazy: set.has('lazy')
    }
  })

  const isValid = computed<boolean | null>(() => {
    if (options.error()) return false
    if (!options.rules().length) return true
    if (isPristine.value) {
      return internalErrorMessages.value.length > 0 || flags.value.lazy ? null : true
    }
    return internalErrorMessages.value.length === 0
  })

  const isInvalid = computed(() => {
    if (isValid.value === false) return true
    if (options.error() === false) return false
    return options.error() ?? options.field?.invalid.value ?? false
  })

  /** 组件自己渲染的错误文案（在 FormField 内时由字段外壳展示） */
  const visibleError = computed(() =>
    isPristine.value ? undefined : internalErrorMessages.value[0]
  )

  async function validate(silent = false): Promise<string[]> {
    const results: string[] = []
    const maxCount = Math.max(0, Number(options.maxErrors()) || 0)
    for (const rule of options.rules()) {
      if (results.length >= maxCount) break
      const handler = typeof rule === 'function' ? rule : () => rule
      const result = await handler(options.value())
      if (result === true) continue
      if (result !== false && typeof result !== 'string') {
        console.warn(
          `[${options.componentName}] rules 必须返回 true / false / 字符串，已忽略：`,
          result
        )
        continue
      }
      results.push(result || '')
    }
    internalErrorMessages.value = results
    if (options.field?.ruleErrors && !silent) options.field.ruleErrors.value = results
    isPristine.value = silent
    return results
  }

  async function resetValidation(): Promise<void> {
    isPristine.value = true
    if (options.field?.ruleErrors) options.field.ruleErrors.value = []
    if (!flags.value.lazy) await validate(true)
    else internalErrorMessages.value = []
  }

  return { flags, isValid, isInvalid, visibleError, validate, resetValidation }
}

export interface SliderKeydownContext {
  value: number
  min: number
  max: number
  step: number
  vertical: boolean
  isRtl: boolean
  isReversed: boolean
  /** 值方向是否从末端起算（vertical 或 reverse） */
  indexFromEnd: boolean
}

const ARROW_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp']
const RELEVANT_KEYS = ['PageUp', 'PageDown', 'End', 'Home', ...ARROW_KEYS]

/**
 * 键盘语义（Vuetify VSliderThumb.parseKeydown）：
 *   - 方向键按 step 增减；Shift ×3、Ctrl ×2（无 step 时 ×10 / ×5）
 *   - Home / End 跳到区间端点；PageUp / PageDown 每次跳 10 个 step
 */
export function parseSliderKeydown(
  event: KeyboardEvent,
  ctx: SliderKeydownContext
): number | undefined {
  if (!RELEVANT_KEYS.includes(event.key)) return undefined
  event.preventDefault()
  const step = ctx.step || 0.1
  const steps = (ctx.max - ctx.min) / step
  let value = ctx.value

  if (ARROW_KEYS.includes(event.key)) {
    const increase = ctx.vertical
      ? [ctx.isRtl ? 'ArrowLeft' : 'ArrowRight', ctx.isReversed ? 'ArrowDown' : 'ArrowUp']
      : ctx.indexFromEnd !== ctx.isRtl
        ? ['ArrowLeft', 'ArrowUp']
        : ['ArrowRight', 'ArrowUp']
    const direction = increase.includes(event.key) ? 1 : -1
    const multipliers = ctx.step ? [1, 2, 3] : [1, 5, 10]
    const multiplier = event.shiftKey ? 2 : event.ctrlKey ? 1 : 0
    value = value + direction * step * multipliers[multiplier]
  } else if (event.key === 'Home') {
    value = ctx.min
  } else if (event.key === 'End') {
    value = ctx.max
  } else {
    const direction = event.key === 'PageDown' ? 1 : -1
    value = value - direction * step * (steps > 100 ? steps / 10 : 10)
  }

  return clamp(value, ctx.min, ctx.max)
}

export interface SliderDragOptions {
  /** 轨道元素（指针位置换算） */
  getTrack: () => HTMLElement | null
  /** 滑块元素（按下时的抓取偏移 / 聚焦） */
  getThumb: (index: number) => HTMLElement | null
  isVertical: () => boolean
  /** 指针方向是否需要反转（vertical 或 RTL） */
  isInverted: () => boolean
  min: () => number
  max: () => number
  roundValue: (value: number) => number
  /** 是否允许交互（禁用 / 只读时为 false） */
  enabled: () => boolean
  /** 本次按下命中哪个滑块（参数是指针位置对应的值） */
  pickThumb: (value: number, event: MouseEvent | TouchEvent) => number
  /**
   * 拖动回调。返回数字时会更新当前滑块下标（区间滑块在重合时切换），
   * 该下标在后续 move / end 之间保持，避免来回跳变。
   */
  onStart?: (index: number, value: number) => number | void
  onMove: (index: number, value: number) => number | void
  onEnd?: (index: number, value: number) => number | void
}

/**
 * 拖动交互（Vuetify useSlider）：
 *   - 按下轨道 → 滑块跳到指针位置；按下滑块 → 保留抓取偏移，拖动不跳变
 *   - 按下时聚焦当前滑块；拖动期间用 window 监听移动 / 抬起，松手即解绑
 */
export function useSliderDrag(options: SliderDragOptions) {
  const isDragging = ref(false)
  let activeIndex = 0
  let startOffset = 0

  function pointOf(event: MouseEvent | TouchEvent): { clientX: number; clientY: number } {
    const touch = 'touches' in event ? (event.touches[0] ?? event.changedTouches?.[0]) : event
    return { clientX: touch?.clientX ?? 0, clientY: touch?.clientY ?? 0 }
  }

  function valueAt(event: MouseEvent | TouchEvent): number {
    const track = options.getTrack()
    if (!track) return options.min()
    const rect = track.getBoundingClientRect()
    const vertical = options.isVertical()
    const size = vertical ? rect.height : rect.width
    const origin = vertical ? rect.top : rect.left
    const point = vertical ? pointOf(event).clientY : pointOf(event).clientX
    let ratio = size > 0 ? clamp((point - origin - startOffset) / size, 0, 1) : 0
    if (options.isInverted()) ratio = 1 - ratio
    return options.roundValue(options.min() + ratio * (options.max() - options.min()))
  }

  function handleStart(event: MouseEvent | TouchEvent) {
    const pointerValue = valueAt(event)
    activeIndex = options.pickThumb(pointerValue, event)
    const thumb = options.getThumb(activeIndex)
    const onThumb = Boolean(thumb && event.target instanceof Node && thumb.contains(event.target))
    startOffset = 0
    if (onThumb && thumb) {
      const rect = thumb.getBoundingClientRect()
      const point = pointOf(event)
      startOffset = options.isVertical()
        ? point.clientY - (rect.top + rect.height / 2)
        : point.clientX - (rect.left + rect.width / 2)
    }
    // preventDefault 会阻止浏览器默认聚焦，这里显式聚焦当前滑块，
    // 使后续键盘操作与 update:focused 生效（对齐 Vuetify handleStart 的 focus 行为）。
    thumb?.focus()
    isDragging.value = true
    if (!onThumb) {
      const result = options.onMove(activeIndex, pointerValue)
      if (typeof result === 'number') activeIndex = result
    }
    const startResult = options.onStart?.(activeIndex, pointerValue)
    if (typeof startResult === 'number') activeIndex = startResult
  }

  function handleMove(event: MouseEvent | TouchEvent) {
    const result = options.onMove(activeIndex, valueAt(event))
    if (typeof result === 'number') activeIndex = result
  }

  function handleEnd(event: MouseEvent | TouchEvent) {
    const result = options.onEnd?.(activeIndex, valueAt(event))
    if (typeof result === 'number') activeIndex = result
    isDragging.value = false
    startOffset = 0
    // 松手后立即解绑，否则后续普通移动鼠标也会继续改值（Vuetify onSliderMouseUp 同语义）
    window.removeEventListener('mousemove', handleMove)
    window.removeEventListener('mouseup', handleEnd)
    window.removeEventListener('touchmove', handleMove)
    window.removeEventListener('touchend', handleEnd)
  }

  function onMousedown(event: MouseEvent) {
    if (!options.enabled()) return
    event.preventDefault()
    handleStart(event)
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleEnd)
  }

  function onTouchstart(event: TouchEvent) {
    if (!options.enabled()) return
    handleStart(event)
    window.addEventListener('touchmove', handleMove)
    window.addEventListener('touchend', handleEnd)
  }

  onBeforeUnmount(() => {
    window.removeEventListener('mousemove', handleMove)
    window.removeEventListener('mouseup', handleEnd)
    window.removeEventListener('touchmove', handleMove)
    window.removeEventListener('touchend', handleEnd)
  })

  return { isDragging, onMousedown, onTouchstart }
}
