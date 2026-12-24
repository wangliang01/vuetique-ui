/**
 * useTooltip —— 无头 Tooltip 内核（0 行视觉 CSS）
 *
 * 负责悬浮提示的共享行为，不做任何 Vuetify 词汇映射（location、content 插槽等在皮肤层）：
 *   - 展开状态：受控（open）与非受控（defaultOpen）双模式
 *   - 触发方式：hover / focus / click（各自可开关，含延迟）
 *   - triggerProps：给任意触发元素直接 v-bind 的事件 + aria-describedby + ref
 *   - bindElement：把同一套事件 / aria 绑定到外部元素（如 Vuetify 的 activator="parent"）
 *   - 浮层定位：Floating UI（top / bottom / left / right 等 Placement），滚动 / 尺寸变化自动跟随
 *   - 关闭：Escape 与外部 pointerdown（复用 useDismissableLayer 层栈，嵌套浮层只关最上层）
 */
import { computed, onScopeDispose, ref, watch } from 'vue'
import { toValue, type MaybeRefOrGetter } from 'vue'
import {
  autoUpdate,
  flip,
  offset as offsetMiddleware,
  shift,
  useFloating,
  type Placement
} from '@floating-ui/vue'
import { useControllableState } from '../../internal/useControllableState'
import { useVtId } from '../../internal/useId'
import { useDismissableLayer } from '../../internal/useDismissableLayer'

export interface UseTooltipOptions {
  /** 受控展开状态。返回 undefined 表示非受控 */
  open?: MaybeRefOrGetter<boolean | undefined>
  /** 非受控初始展开状态 */
  defaultOpen?: boolean
  /** 悬停 / 聚焦后延迟展开的毫秒数 */
  openDelay?: MaybeRefOrGetter<number | string | undefined>
  /** 移出 / 失焦后延迟关闭的毫秒数 */
  closeDelay?: MaybeRefOrGetter<number | string | undefined>
  /** 悬停触发，默认开启 */
  openOnHover?: MaybeRefOrGetter<boolean | undefined>
  /** 聚焦触发，默认跟随 openOnHover */
  openOnFocus?: MaybeRefOrGetter<boolean | undefined>
  /** 点击触发，默认仅在 hover / focus 都关闭时开启 */
  openOnClick?: MaybeRefOrGetter<boolean | undefined>
  /** 提示内容元素 id（触发器 aria-describedby 的目标），默认自动生成 */
  id?: MaybeRefOrGetter<string | undefined>
  /** 首选弹出位置（Floating UI placement），默认 top */
  placement?: MaybeRefOrGetter<Placement | undefined>
  /** 与触发元素的间距（px），默认 10 */
  offset?: MaybeRefOrGetter<number | string | undefined>
  /** 展开状态变化回调（受控 / 非受控都会调用） */
  onOpenChange?: (open: boolean) => void
}

function resolveElement(value: unknown): HTMLElement | null {
  if (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement) return value
  const el = (value as { $el?: unknown } | null)?.$el
  return typeof HTMLElement !== 'undefined' && el instanceof HTMLElement ? el : null
}

function isFocusVisible(el: HTMLElement): boolean {
  if (typeof el.matches !== 'function') return true
  try {
    return el.matches(':focus-visible')
  } catch {
    return true
  }
}

export function useTooltip(options: UseTooltipOptions = {}) {
  const uid = useVtId('vt-tooltip')
  const contentId = computed(() => toValue(options.id) || uid)

  const hoverEnabled = computed(() => toValue(options.openOnHover) ?? true)
  const focusEnabled = computed(() => toValue(options.openOnFocus) ?? hoverEnabled.value)
  const clickEnabled = computed(
    () => toValue(options.openOnClick) ?? (!hoverEnabled.value && !focusEnabled.value)
  )

  const [isOpen, setOpenState] = useControllableState<boolean>({
    prop: () => toValue(options.open),
    defaultProp: options.defaultOpen ?? false,
    onChange: (next) => options.onOpenChange?.(next)
  })

  /* ---------- 延迟 ---------- */

  let timer: ReturnType<typeof setTimeout> | undefined

  function clearTimer(): void {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
  }

  function schedule(next: boolean): void {
    clearTimer()
    const delay = Number(next ? toValue(options.openDelay) : toValue(options.closeDelay))
    if (!Number.isFinite(delay) || delay <= 0) {
      setOpenState(next)
      return
    }
    timer = setTimeout(() => {
      timer = undefined
      setOpenState(next)
    }, delay)
  }

  /* ---------- 元素收集 ---------- */

  const triggerEl = ref<HTMLElement | null>(null)
  const contentEl = ref<HTMLElement | null>(null)

  function setTriggerEl(value: unknown): void {
    triggerEl.value = resolveElement(value)
  }

  /* ---------- hover / focus / click ---------- */

  let hovered = false
  let focused = false

  function wantsOpen(): boolean {
    return (hoverEnabled.value && hovered) || (focusEnabled.value && focused)
  }

  function sync(): void {
    schedule(wantsOpen())
  }

  function handleMouseenter(event?: Event): void {
    if (!hoverEnabled.value) return
    hovered = true
    const el = resolveElement(event?.currentTarget)
    if (el) triggerEl.value = el
    sync()
  }

  function handleMouseleave(): void {
    if (!hoverEnabled.value) return
    hovered = false
    sync()
  }

  function handleFocus(event?: Event): void {
    if (!focusEnabled.value) return
    const el = resolveElement(event?.currentTarget) ?? triggerEl.value
    if (el && !isFocusVisible(el)) return
    focused = true
    if (el) triggerEl.value = el
    sync()
  }

  function handleBlur(): void {
    if (!focusEnabled.value) return
    focused = false
    sync()
  }

  function handleClick(event?: Event): void {
    if (!clickEnabled.value) return
    clearTimer()
    const el = resolveElement(event?.currentTarget)
    if (el) triggerEl.value = el
    setOpenState(!isOpen.value)
  }

  /* ---------- triggerProps（插槽触发元素直接 v-bind） ---------- */

  const triggerProps = computed<Record<string, unknown>>(() => {
    const props: Record<string, unknown> = {
      ref: setTriggerEl,
      'aria-describedby': isOpen.value ? contentId.value : undefined
    }
    if (hoverEnabled.value) {
      props.onMouseenter = handleMouseenter
      props.onMouseleave = handleMouseleave
    }
    if (focusEnabled.value) {
      props.onFocus = handleFocus
      props.onBlur = handleBlur
    }
    if (clickEnabled.value) {
      props.onClick = handleClick
    }
    return props
  })

  /* ---------- bindElement（activator="parent" / 选择器） ---------- */

  let boundEl: HTMLElement | null = null
  let initialDescribedBy: string | null = null

  function syncDescribedBy(): void {
    if (!boundEl) return
    if (isOpen.value) {
      boundEl.setAttribute('aria-describedby', contentId.value)
    } else if (initialDescribedBy !== null) {
      boundEl.setAttribute('aria-describedby', initialDescribedBy)
    } else {
      boundEl.removeAttribute('aria-describedby')
    }
  }

  function unbindElement(): void {
    if (!boundEl) return
    const el = boundEl
    el.removeEventListener('mouseenter', handleMouseenter)
    el.removeEventListener('mouseleave', handleMouseleave)
    el.removeEventListener('focus', handleFocus)
    el.removeEventListener('blur', handleBlur)
    el.removeEventListener('click', handleClick)
    if (el.getAttribute('aria-describedby') === contentId.value) {
      if (initialDescribedBy !== null) el.setAttribute('aria-describedby', initialDescribedBy)
      else el.removeAttribute('aria-describedby')
    }
    if (triggerEl.value === el) triggerEl.value = null
    boundEl = null
    initialDescribedBy = null
  }

  function bindElement(el: HTMLElement | null): void {
    if (el === boundEl) return
    unbindElement()
    boundEl = el
    if (!el) return
    initialDescribedBy = el.getAttribute('aria-describedby')
    el.addEventListener('mouseenter', handleMouseenter)
    el.addEventListener('mouseleave', handleMouseleave)
    el.addEventListener('focus', handleFocus)
    el.addEventListener('blur', handleBlur)
    el.addEventListener('click', handleClick)
    triggerEl.value = el
    syncDescribedBy()
  }

  watch(isOpen, syncDescribedBy)

  /* ---------- 定位 ---------- */

  const { floatingStyles, placement: resolvedPlacement } = useFloating(triggerEl, contentEl, {
    placement: computed(() => toValue(options.placement) ?? 'top'),
    strategy: 'absolute',
    // 用 left / top 而不是 transform 定位：腾出 transform 给 scale / scroll 过渡使用
    transform: false,
    middleware: computed(() => [
      offsetMiddleware(Number(toValue(options.offset) ?? 10) || 0),
      flip({ padding: 8 }),
      shift({ padding: 8 })
    ]),
    whileElementsMounted: autoUpdate
  })

  const side = computed(() => resolvedPlacement.value.split('-')[0])
  const align = computed(() => resolvedPlacement.value.split('-')[1] ?? 'center')

  /* ---------- 关闭（Escape / 外部 pointerdown） ---------- */

  function close(): void {
    clearTimer()
    setOpenState(false)
  }

  function open(): void {
    clearTimer()
    setOpenState(true)
  }

  useDismissableLayer({
    open: () => isOpen.value,
    content: contentEl,
    trigger: triggerEl,
    onDismiss: close
  })

  onScopeDispose(() => {
    clearTimer()
    unbindElement()
  })

  return {
    isOpen,
    contentId,
    triggerEl,
    contentEl,
    triggerProps,
    floatingStyles,
    side,
    align,
    bindElement,
    open,
    close
  }
}

export type UseTooltipReturn = ReturnType<typeof useTooltip>
