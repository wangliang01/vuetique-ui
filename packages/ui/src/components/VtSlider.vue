<script setup lang="ts">
/**
 * VtSlider —— Vuetify 语义滑杆（对齐 Vuetify 3.6.13 VSlider）。
 *
 * 行为以 Vuetify 源码为准：
 *   - min / max / step 归一化：roundValue 先夹进区间，再按 step 取整（保留 min 的偏移量）
 *   - 轨道按下 / 拖动改值；滑块聚焦后可用键盘（← → ↑ ↓ / Home / End / PageUp / PageDown，
 *     Shift ×3、Ctrl ×2；无 step 时 ×10 / ×5）
 *   - ticks：show-ticks="always" 常显，聚焦 / 悬停时显示；ticks 可传数组或 { 值: 文案 }
 *   - thumb-label：'always' 常显，聚焦时显示；默认显示取整后的数值
 *   - direction="vertical"：最小值在下、最大值在上
 *   - prepend / append：图标与插槽；label 渲染在 prepend 区
 *   - rules 与 VtForm / VtFormField 协作（错误交给字段外壳展示）
 *
 * 颜色：语义色映射到 --vt-color-* 令牌，自定义 CSS 颜色原样写入局部 CSS 变量。
 */
import {
  computed,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useSlots,
  watch,
  type CSSProperties
} from 'vue'
import { useConfig, useControllableState, useFormField, useVtId } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { useForm, type FormRegistration, type FormRule } from './formContext'
import { defaultIcons } from '../icons'
import {
  parseSliderKeydown,
  sliderPosition,
  useSliderDrag,
  useSliderSteps,
  useSliderTicks,
  useSliderValidation,
  type SliderTick
} from './slider'

defineOptions({ name: 'VtSlider', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model）；不传为非受控 */
    modelValue?: number | string
    /** 最小值，默认 0 */
    min?: number | string
    /** 最大值，默认 100 */
    max?: number | string
    /** 步长；0 表示连续取值（Vuetify 语义） */
    step?: number | string
    /** 方向：horizontal（默认）/ vertical */
    direction?: 'horizontal' | 'vertical'
    /** 反转方向（RTL 由 ConfigProvider 的 dir 决定） */
    reverse?: boolean
    /** 禁用 */
    disabled?: boolean
    /** 只读 */
    readonly?: boolean
    /** 错误态 */
    error?: boolean
    /** 必填 */
    required?: boolean
    /** 强调色（语义色名或任意 CSS 颜色） */
    color?: string
    /** 轨道底色 */
    trackColor?: string
    /** 滑块颜色 */
    thumbColor?: string
    /** 填充色 */
    trackFillColor?: string
    /** 滑块直径，默认 20 */
    thumbSize?: number | string
    /** 轨道粗细，默认 4 */
    trackSize?: number | string
    /** 刻度尺寸，默认 2 */
    tickSize?: number | string
    /** 是否显示刻度：true（聚焦 / 悬停时显示）/ 'always'（常显） */
    showTicks?: boolean | 'always'
    /** 刻度：数组或 { 值: 文案 } */
    ticks?: number[] | Record<string, string>
    /** 滑块数值标签：true（聚焦时显示）/ 'always'（常显） */
    thumbLabel?: boolean | 'always'
    /** 标签 */
    label?: string
    /** 前置图标 */
    prependIcon?: string
    /** 后置图标 */
    appendIcon?: string
    /** 原生表单字段名 */
    name?: string
    /** 控件 id */
    id?: string
    /** 校验规则 */
    rules?: FormRule[]
    /** 校验时机：input / blur / lazy */
    validateOn?: string
    /** 最多展示的错误条数 */
    maxErrors?: number | string
    /** 隐藏详情：true 隐藏 / 'auto' 无消息时隐藏（默认） */
    hideDetails?: boolean | 'auto'
  }>(),
  {
    modelValue: undefined,
    min: 0,
    max: 100,
    step: 0,
    direction: 'horizontal',
    reverse: false,
    // 显式 undefined：未传时继承 FormField，显式 false 可关闭继承。
    disabled: undefined,
    readonly: false,
    error: undefined,
    required: undefined,
    color: undefined,
    trackColor: undefined,
    thumbColor: undefined,
    trackFillColor: undefined,
    thumbSize: 20,
    trackSize: 4,
    tickSize: 2,
    showTicks: false,
    ticks: undefined,
    thumbLabel: undefined,
    label: undefined,
    prependIcon: undefined,
    appendIcon: undefined,
    name: undefined,
    id: undefined,
    rules: () => [],
    validateOn: undefined,
    maxErrors: 1,
    hideDetails: 'auto'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'update:focused': [value: boolean]
  start: [value: number]
  end: [value: number]
}>()

const attrs = useAttrs()
const slots = useSlots()
const config = useConfig()
const isRtl = computed(() => config.value.dir === 'rtl')

const field = useFormField()
const form = useForm()
const fallbackId = useVtId('vt-slider')
const labelId = useVtId('vt-slider-label')
const fieldId = computed(() => props.id ?? field?.id.value ?? fallbackId)

const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)
const isReadonly = computed(() => props.readonly)
const isVertical = computed(() => props.direction === 'vertical')
/** Vuetify：indexFromEnd = vertical !== reverse */
const isReversed = computed(() => props.reverse)
const indexFromEnd = computed(() => isVertical.value !== isReversed.value)

/* ---------- 值 ---------- */
const steps = useSliderSteps({
  min: () => props.min,
  max: () => props.max,
  step: () => props.step
})

const [rawValue, setRawValue] = useControllableState<number>({
  prop: () => (props.modelValue !== undefined ? Number(props.modelValue) : undefined),
  defaultProp: 0,
  onChange: (next) => emit('update:modelValue', next)
})

const value = computed(() => steps.roundValue(Number(rawValue.value ?? steps.min.value)))

function setValue(next: number): number {
  const rounded = steps.roundValue(next)
  setRawValue(rounded)
  return rounded
}

const position = computed(() => sliderPosition(value.value, steps.min.value, steps.max.value))

/* ---------- 刻度 ---------- */
const showTicksEnabled = computed(() => props.showTicks === true || props.showTicks === 'always')
const { parsedTicks, hasLabels } = useSliderTicks({
  showTicks: () => showTicksEnabled.value,
  ticks: () => props.ticks,
  min: () => steps.min.value,
  max: () => steps.max.value,
  step: () => steps.step.value,
  position: (val) => sliderPosition(val, steps.min.value, steps.max.value)
})

/* ---------- 颜色 ---------- */
const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
const semanticColor = computed(() =>
  props.color && SEMANTIC_COLORS.includes(props.color) ? props.color : undefined
)
const hasAccent = computed(() => Boolean(props.color?.trim()))
const rootStyle = computed<CSSProperties | undefined>(() => {
  const style: Record<string, string> = {}
  const color = props.color?.trim()
  if (color && !semanticColor.value) style['--vt-slider-color'] = color
  if (props.trackColor?.trim()) style['--vt-slider-track-color'] = props.trackColor.trim()
  if (props.thumbColor?.trim()) style['--vt-slider-thumb-color'] = props.thumbColor.trim()
  if (props.trackFillColor?.trim()) style['--vt-slider-fill-color'] = props.trackFillColor.trim()
  style['--vt-slider-thumb-size'] = `${Number(props.thumbSize) || 0}px`
  style['--vt-slider-track-size'] = `${Number(props.trackSize) || 0}px`
  style['--vt-slider-tick-size'] = `${Number(props.tickSize) || 0}px`
  return style as CSSProperties
})

/* ---------- 校验 ---------- */
const isFocused = ref(false)
const { flags, isValid, isInvalid, visibleError, validate, resetValidation } = useSliderValidation({
  rules: () => props.rules,
  validateOn: () => props.validateOn,
  maxErrors: () => props.maxErrors,
  error: () => props.error,
  value: () => value.value,
  field,
  form,
  componentName: 'VtSlider'
})

async function reset(): Promise<void> {
  setValue(steps.min.value)
  await resetValidation()
}

const registration: FormRegistration = {
  id: fieldId.value,
  validate,
  reset,
  resetValidation
}
onBeforeMount(() => form?.register(registration))
onBeforeUnmount(() => form?.unregister(registration.id))
onMounted(() => {
  if (!flags.value.lazy) void validate(true)
})
watch(value, (next) => {
  if (flags.value.input && next != null) void validate()
})

/* ---------- 交互 ---------- */
const trackRef = ref<HTMLElement | null>(null)
const thumbRef = ref<HTMLElement | null>(null)

const drag = useSliderDrag({
  getTrack: () => trackRef.value,
  getThumb: () => thumbRef.value,
  isVertical: () => isVertical.value,
  isInverted: () => (isVertical.value ? indexFromEnd.value : indexFromEnd.value !== isRtl.value),
  min: () => steps.min.value,
  max: () => steps.max.value,
  roundValue: steps.roundValue,
  enabled: () => !isDisabled.value && !isReadonly.value,
  pickThumb: () => 0,
  onStart: () => emit('start', value.value),
  // 注意：返回值数字会被 useSliderDrag 视为滑块下标，这里不能隐式返回 setValue 的结果
  onMove: (_index, next) => {
    setValue(next)
  },
  onEnd: (_index, next) => {
    emit('end', setValue(next))
  }
})

function onThumbKeydown(event: KeyboardEvent) {
  if (isDisabled.value || isReadonly.value) return
  const next = parseSliderKeydown(event, {
    value: value.value,
    min: steps.min.value,
    max: steps.max.value,
    step: steps.step.value,
    vertical: isVertical.value,
    isRtl: isRtl.value,
    isReversed: isReversed.value,
    indexFromEnd: indexFromEnd.value
  })
  if (next === undefined) return
  setValue(next)
}

function onFocus() {
  if (isDisabled.value || isFocused.value) return
  isFocused.value = true
  emit('update:focused', true)
}

function onBlur() {
  if (isFocused.value) {
    isFocused.value = false
    emit('update:focused', false)
  }
  if (flags.value.blur) void validate()
}

function focusThumb() {
  thumbRef.value?.focus()
}

/* ---------- 展示 ---------- */
const hasOwnLabel = computed(() => Boolean(props.label) || Boolean(slots.label))
/** 外层 FormField 已有标签时不再重复渲染自身标签 */
const showLabel = computed(() => hasOwnLabel.value && !field?.labelId.value)
const thumbLabelledBy = computed(() => {
  if (attrs['aria-labelledby']) return attrs['aria-labelledby'] as string
  if (showLabel.value) return labelId
  return field?.labelId.value
})
const hasPrepend = computed(() => Boolean(slots.prepend || props.prependIcon || showLabel.value))
const hasAppend = computed(() => Boolean(slots.append || props.appendIcon))
const showDetails = computed(() => {
  if (props.hideDetails === true) return false
  if (props.hideDetails === 'auto') return Boolean(ownError.value)
  return true
})
/** 在 FormField 内时错误交给字段外壳展示，组件自己不渲染 */
const ownError = computed(() => (field ? undefined : visibleError.value))
const thumbLabelText = computed(() =>
  value.value.toFixed(steps.step.value ? steps.decimals.value : 1)
)
const showThumbLabel = computed(
  () => props.thumbLabel === 'always' || (Boolean(props.thumbLabel) && isFocused.value)
)
const fillStyle = computed<CSSProperties>(() =>
  isVertical.value
    ? { insetBlockEnd: '0%', height: `${position.value}%` }
    : { insetInlineStart: '0%', width: `${position.value}%` }
)
const trackStyle = computed<CSSProperties>(() =>
  isVertical.value
    ? { insetBlockEnd: '0%', height: '100%' }
    : { insetInlineStart: '0%', width: '100%' }
)
const thumbStyle = computed<CSSProperties>(
  () =>
    ({
      '--vt-slider-thumb-position': `${indexFromEnd.value ? 100 - position.value : position.value}%`
    }) as CSSProperties
)

function tickStyle(tick: SliderTick): CSSProperties {
  if (tick.value === steps.min.value || tick.value === steps.max.value) return {}
  return isVertical.value
    ? { insetBlockEnd: `${tick.position}%` }
    : { insetInlineStart: `${tick.position}%` }
}

function resolveIcon(icon: string | undefined): string | undefined {
  if (!icon) return undefined
  if (icon.startsWith('$')) {
    const key = icon.slice(1) as keyof typeof defaultIcons
    return defaultIcons[key] ?? icon
  }
  return icon
}

const slotProps = computed(() => ({
  id: fieldId.value,
  label: props.label,
  value: value.value,
  modelValue: value.value
}))

defineExpose({ reset, resetValidation, validate, isValid })
</script>

<template>
  <div
    class="vt-slider"
    :class="attrs.class"
    :style="[attrs.style, rootStyle]"
    data-vt-part="slider"
    :data-direction="direction"
    :data-color="semanticColor"
    :data-accent="hasAccent ? '' : undefined"
    :data-track-color="trackColor ? '' : undefined"
    :data-disabled="isDisabled ? '' : undefined"
    :data-readonly="isReadonly ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    :data-focused="isFocused ? '' : undefined"
    :data-show-ticks="showTicks === 'always' ? 'always' : undefined"
    :data-has-labels="hasLabels ? '' : undefined"
  >
    <div v-if="hasPrepend" class="vt-slider__prepend">
      <VtIcon v-if="prependIcon" :icon="resolveIcon(prependIcon)" size="24" />
      <label
        v-if="showLabel"
        class="vt-slider__label"
        :id="labelId"
        :for="fieldId"
        @click="focusThumb"
      >
        <slot name="label" v-bind="slotProps">{{ label }}</slot>
      </label>
      <slot name="prepend" v-bind="slotProps" />
    </div>

    <div class="vt-slider__control">
      <div
        class="vt-slider__container"
        data-vt-part="slider-container"
        @mousedown="drag.onMousedown"
        @touchstart.passive="drag.onTouchstart"
      >
        <input
          type="hidden"
          :id="fieldId"
          :name="name || fieldId"
          :value="value"
          :disabled="isDisabled"
        />
        <div ref="trackRef" class="vt-slider__track" data-vt-part="slider-track">
          <div class="vt-slider__track-background" :style="trackStyle" />
          <div class="vt-slider__track-fill" :style="fillStyle" />
          <div v-if="showTicksEnabled" class="vt-slider__ticks">
            <div
              v-for="(tick, index) in parsedTicks"
              :key="tick.value"
              class="vt-slider__tick"
              :data-first="tick.value === steps.min.value ? '' : undefined"
              :data-last="tick.value === steps.max.value ? '' : undefined"
              :data-filled="tick.position <= position ? '' : undefined"
              :style="tickStyle(tick)"
            >
              <div v-if="tick.label || slots['tick-label']" class="vt-slider__tick-label">
                <slot name="tick-label" :tick="tick" :index="index">{{ tick.label }}</slot>
              </div>
            </div>
          </div>
        </div>
        <div
          ref="thumbRef"
          class="vt-slider__thumb"
          data-vt-part="slider-thumb"
          data-vt-thumb="start"
          role="slider"
          :tabindex="isDisabled ? -1 : 0"
          :aria-valuemin="steps.min.value"
          :aria-valuemax="steps.max.value"
          :aria-valuenow="value"
          :aria-orientation="direction"
          :aria-labelledby="thumbLabelledBy"
          :aria-label="thumbLabelledBy ? undefined : name"
          :aria-describedby="field?.describedBy.value"
          :aria-readonly="isReadonly ? 'true' : undefined"
          :aria-invalid="isInvalid ? 'true' : undefined"
          :style="thumbStyle"
          @keydown="onThumbKeydown"
          @focus="onFocus"
          @blur="onBlur"
        >
          <div class="vt-slider__thumb-surface" />
          <div v-show="showThumbLabel" class="vt-slider__thumb-label-container">
            <div class="vt-slider__thumb-label">
              <slot name="thumb-label" :model-value="value">{{ thumbLabelText }}</slot>
            </div>
          </div>
        </div>
      </div>

      <div v-if="showDetails" class="vt-slider__details">
        <div v-if="ownError" class="vt-slider__message" role="alert">
          <slot name="message" :message="ownError">{{ ownError }}</slot>
        </div>
      </div>
    </div>

    <div v-if="hasAppend" class="vt-slider__append">
      <VtIcon v-if="appendIcon" :icon="resolveIcon(appendIcon)" size="24" />
      <slot name="append" v-bind="slotProps" />
    </div>
  </div>
</template>
