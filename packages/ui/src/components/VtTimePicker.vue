<script setup lang="ts">
/**
 * VtTimePicker —— 时间选择器（对齐 Vuetify 3.6 labs VTimePicker 的核心子集，API 词汇一一对应）。
 *
 * 覆盖：表盘选时（小时 / 分钟 / 秒的三段时间按钮 + 圆形表盘）、format='ampm' | '24hr'
 * （24 小时双层表盘，内圈半径 0.62）、useSeconds、allowedHours / allowedMinutes / allowedSeconds
 * （数组或函数）、min / max、ampmInTitle、scrollable（滚轮步进）、title / hideHeader、
 * 插槽 title / actions、color / elevation / disabled / readonly。
 * 事件：update:modelValue（`HH:mm`，useSeconds 时 `HH:mm:ss`，24 小时制）、update:hour / minute / second / period。
 * 交互：点刻度或拖动表盘结束、滚轮、键盘（方向键逐刻度、Home / End 首尾）。
 * 与 Vuetify 的差异：任一字段变化且时 / 分（及秒）齐全时都会更新 modelValue（Vuetify 仅分钟 / 秒阶段更新）；
 * ampm 模式下时段切换按钮始终可见（Vuetify 仅在 ampmInTitle 时显示）。
 * 未包含：landscape 布局、Vuetify 的过渡动画。
 * 样式见 styles/time-picker.css。
 */
import { computed, onBeforeUnmount, ref, watch, type CSSProperties } from 'vue'
import { useConfig } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { buildAccentStyle } from '../utils/accent'
import {
  SelectingTimes,
  convert24to12,
  formatTimeValue,
  pad,
  parseTime,
  parseTimeLimit,
  toAllowedFn,
  type SelectingTime,
  type TimeFormat,
  type TimePeriod
} from '../utils/time'

defineOptions({ name: 'VtTimePicker', inheritAttrs: false })

type AllowedTimeInput = number[] | ((value: number) => boolean)
type AllowedFn = ((value: number) => boolean) | undefined

const props = withDefaults(
  defineProps<{
    /** 时间：`HH:mm` / `HH:mm:ss` / `h:mm am` / `h:mm pm` 或 Date；不传为非受控 */
    modelValue?: string | Date | null
    /** 显示格式：ampm（12 小时表盘 + 时段切换）或 24hr（双层 24 小时表盘）；默认 ampm */
    format?: TimeFormat
    /** 显示并输出秒 */
    useSeconds?: boolean
    /** 允许的小时：24 小时制数字数组或 (hour) => boolean */
    allowedHours?: AllowedTimeInput
    /** 允许的分钟：数组或 (minute) => boolean */
    allowedMinutes?: AllowedTimeInput
    /** 允许的秒：数组或 (second) => boolean */
    allowedSeconds?: AllowedTimeInput
    /** 最小时间，如 '08:30' 或 '08:30:00' */
    min?: string
    /** 最大时间，如 '18:00' 或 '18:00:00' */
    max?: string
    /** 允许滚轮步进表盘 */
    scrollable?: boolean
    /** 时段切换按钮放在标题行右侧（默认放在时间按钮旁） */
    ampmInTitle?: boolean
    /** 标题，默认取 locale.timePickerTitle */
    title?: string
    /** 隐藏标题行（ampmInTitle 失效，时段按钮回到时间按钮旁） */
    hideHeader?: boolean
    disabled?: boolean
    /** 只读：表盘与时间按钮不可改值 */
    readonly?: boolean
    /** 强调色：语义色或任意 CSS 颜色，默认 primary */
    color?: string
    /** 阴影档位 0–24，默认 2 */
    elevation?: number | string
  }>(),
  {
    modelValue: undefined,
    format: 'ampm',
    useSeconds: false,
    allowedHours: undefined,
    allowedMinutes: undefined,
    allowedSeconds: undefined,
    min: undefined,
    max: undefined,
    scrollable: false,
    ampmInTitle: false,
    title: undefined,
    hideHeader: false,
    disabled: false,
    readonly: false,
    color: 'primary',
    elevation: 2
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
  'update:hour': [hour: number | null]
  'update:minute': [minute: number | null]
  'update:second': [second: number | null]
  'update:period': [period: TimePeriod]
}>()

const config = useConfig()

const RANGE_HOURS_12_AM = Array.from({ length: 12 }, (_, i) => i)
const RANGE_HOURS_12_PM = RANGE_HOURS_12_AM.map((v) => v + 12)
const RANGE_HOURS_24 = Array.from({ length: 24 }, (_, i) => i)
const RANGE_60 = Array.from({ length: 60 }, (_, i) => i)
const INNER_RADIUS_SCALE = 0.62

/* ---------- 输入状态 ---------- */
const inputHour = ref<number | null>(null)
const inputMinute = ref<number | null>(null)
const inputSecond = ref<number | null>(null)
const period = ref<TimePeriod>('am')
const selecting = ref<SelectingTime>(SelectingTimes.Hour)

/** 上一次已发射（或初始载入）的值：用于避免重复 emit 相同的 modelValue */
const lazyInputHour = ref<number | null>(null)
const lazyInputMinute = ref<number | null>(null)
const lazyInputSecond = ref<number | null>(null)

function setInputData(value: unknown): void {
  const parsed = parseTime(value)
  inputHour.value = parsed.hour
  inputMinute.value = parsed.minute
  inputSecond.value = parsed.second
  period.value = parsed.period
  lazyInputHour.value = parsed.hour
  lazyInputMinute.value = parsed.minute
  lazyInputSecond.value = props.useSeconds ? parsed.second : null
}

setInputData(props.modelValue)

watch(
  () => props.modelValue,
  (value) => setInputData(value)
)

const isAmPm = computed(() => props.format === 'ampm')

const selectingName = computed<'hour' | 'minute' | 'second'>(() =>
  selecting.value === SelectingTimes.Hour
    ? 'hour'
    : selecting.value === SelectingTimes.Minute
      ? 'minute'
      : 'second'
)

/* ---------- 允许值（逻辑移植 Vuetify isAllowedHourCb / MinuteCb / SecondCb） ---------- */
const isAllowedHourCb = computed<AllowedFn>(() => {
  const cb = toAllowedFn(props.allowedHours)
  if (!props.min && !props.max) return cb
  const min = parseTimeLimit(props.min)
  const max = parseTimeLimit(props.max)
  const minHour = min ? min[0] : 0
  const maxHour = max ? max[0] : 23
  return (val: number) => val >= minHour && val <= maxHour && (!cb || cb(val))
})

const isAllowedMinuteCb = computed<AllowedFn>(() => {
  const cb = toAllowedFn(props.allowedMinutes)
  const hourAllowed =
    !isAllowedHourCb.value || inputHour.value === null || isAllowedHourCb.value(inputHour.value)
  if (!props.min && !props.max) return hourAllowed ? cb : () => false
  const min = parseTimeLimit(props.min) ?? [0, 0, 0]
  const max = parseTimeLimit(props.max) ?? [23, 59, 59]
  const minTime = min[0] * 60 + min[1]
  const maxTime = max[0] * 60 + max[1]
  return (val: number) => {
    const time = 60 * (inputHour.value ?? 0) + val
    return time >= minTime && time <= maxTime && hourAllowed && (!cb || cb(val))
  }
})

const isAllowedSecondCb = computed<AllowedFn>(() => {
  const cb = toAllowedFn(props.allowedSeconds)
  const hourAllowed =
    !isAllowedHourCb.value || inputHour.value === null || isAllowedHourCb.value(inputHour.value)
  const minuteAllowed =
    hourAllowed &&
    (!isAllowedMinuteCb.value ||
      inputMinute.value === null ||
      isAllowedMinuteCb.value(inputMinute.value))
  if (!props.min && !props.max) return minuteAllowed ? cb : () => false
  const min = parseTimeLimit(props.min) ?? [0, 0, 0]
  const max = parseTimeLimit(props.max) ?? [23, 59, 59]
  const minTime = min[0] * 3600 + min[1] * 60 + min[2]
  const maxTime = max[0] * 3600 + max[1] * 60 + max[2]
  return (val: number) => {
    const time = 3600 * (inputHour.value ?? 0) + 60 * (inputMinute.value ?? 0) + val
    return time >= minTime && time <= maxTime && minuteAllowed && (!cb || cb(val))
  }
})

/* ---------- 输出 ---------- */
function genValue(): string | null {
  return formatTimeValue(inputHour.value, inputMinute.value, inputSecond.value, props.useSeconds)
}

function commitValue(): void {
  const value = genValue()
  if (value === null) return
  if (
    inputHour.value === lazyInputHour.value &&
    inputMinute.value === lazyInputMinute.value &&
    (!props.useSeconds || inputSecond.value === lazyInputSecond.value)
  ) {
    return
  }
  lazyInputHour.value = inputHour.value
  lazyInputMinute.value = inputMinute.value
  lazyInputSecond.value = props.useSeconds ? inputSecond.value : null
  emit('update:modelValue', value)
}

function emitPart(value: number): void {
  if (selecting.value === SelectingTimes.Hour) emit('update:hour', value)
  else if (selecting.value === SelectingTimes.Minute) emit('update:minute', value)
  else emit('update:second', value)
}

/* ---------- 表盘配置 ---------- */
interface ClockConfig {
  min: number
  max: number
  step: number
  double: boolean
  count: number
  roundCount: number
  degreesPerUnit: number
  format: (value: number) => string | number
  allowed: AllowedFn
}

const clockConfig = computed<ClockConfig>(() => {
  let min = 0
  let max = 59
  let step = 5
  let double = false
  let allowed: AllowedFn = undefined
  let format: (value: number) => string | number = (value) => pad(value, 2)

  if (selecting.value === SelectingTimes.Hour) {
    step = 1
    double = !isAmPm.value
    if (isAmPm.value) {
      min = period.value === 'pm' ? 12 : 0
      max = period.value === 'pm' ? 23 : 11
      format = convert24to12
    } else {
      min = 0
      max = 23
      format = (value) => value
    }
    allowed = isAllowedHourCb.value
  } else if (selecting.value === SelectingTimes.Minute) {
    allowed = isAllowedMinuteCb.value
  } else {
    allowed = isAllowedSecondCb.value
  }

  const count = max - min + 1
  const roundCount = double ? count / 2 : count
  const degreesPerUnit = 360 / roundCount
  return { min, max, step, double, count, roundCount, degreesPerUnit, format, allowed }
})

function clockAllowed(value: number): boolean {
  const allowed = clockConfig.value.allowed
  return !allowed || allowed(value)
}

function isInnerValue(value: number): boolean {
  const cfg = clockConfig.value
  return cfg.double && value - cfg.min >= cfg.roundCount
}

const clockValue = computed<number | null>(() =>
  selecting.value === SelectingTimes.Hour
    ? inputHour.value
    : selecting.value === SelectingTimes.Minute
      ? inputMinute.value
      : inputSecond.value
)

/** 当前表盘上显示的数值（未选时回落到范围起点，对齐 Vuetify displayedValue） */
const displayedValue = computed(() => clockValue.value ?? clockConfig.value.min)

interface ClockTick {
  value: number
  text: string
  left: string
  top: string
  inner: boolean
  active: boolean
  isDisabled: boolean
}

const clockTicks = computed<ClockTick[]>(() => {
  const cfg = clockConfig.value
  const ticks: ClockTick[] = []
  for (let value = cfg.min; value <= cfg.max; value += cfg.step) {
    const inner = isInnerValue(value)
    const scale = inner ? INNER_RADIUS_SCALE : 1
    const radians = ((value - cfg.min) * cfg.degreesPerUnit * Math.PI) / 180
    const x = Math.sin(radians) * scale
    const y = -Math.cos(radians) * scale
    ticks.push({
      value,
      text: String(cfg.format(value)),
      left: `${50 + x * 50}%`,
      top: `${50 + y * 50}%`,
      inner,
      active: value === displayedValue.value,
      isDisabled: Boolean(cfg.allowed && !cfg.allowed(value))
    })
  }
  return ticks
})

const handStyle = computed(() => {
  const cfg = clockConfig.value
  const angle = cfg.degreesPerUnit * (displayedValue.value - cfg.min)
  const scale = isInnerValue(displayedValue.value) ? INNER_RADIUS_SCALE : 1
  return { transform: `rotate(${angle}deg) scaleY(${scale})` }
})

/* ---------- 值写入 ---------- */
/** 对应 Vuetify onInput：只改当前段的值（表盘值已是 24 小时制） */
function setSelectingValue(value: number): void {
  if (selecting.value === SelectingTimes.Hour) inputHour.value = value
  else if (selecting.value === SelectingTimes.Minute) inputMinute.value = value
  else inputSecond.value = value
}

/** 改值 + 发出段事件 + 值齐全时发出 modelValue（不切换选择段） */
function commitSelecting(value: number): void {
  setSelectingValue(value)
  emitPart(value)
  commitValue()
}

/** 对应 Vuetify onChange：提交改值后自动推进到下一段（小时 → 分钟 → 秒） */
function onClockChange(value: number): void {
  if (props.disabled || props.readonly) return
  commitSelecting(value)
  if (selecting.value === SelectingTimes.Hour) {
    selecting.value = SelectingTimes.Minute
  } else if (props.useSeconds && selecting.value === SelectingTimes.Minute) {
    selecting.value = SelectingTimes.Second
  }
}

/* ---------- 时段 ---------- */
function firstAllowedHour(value: number): number {
  const allowedFn = isAllowedHourCb.value
  if (!allowedFn) return value
  const range = isAmPm.value ? (value < 12 ? RANGE_HOURS_12_AM : RANGE_HOURS_12_PM) : RANGE_HOURS_24
  const found = range.find((tick) => allowedFn(((tick + value) % range.length) + range[0]!))
  return (((found || 0) + value) % range.length) + range[0]!
}

function setPeriod(next: TimePeriod): void {
  if (props.disabled || props.readonly || period.value === next) return
  period.value = next
  if (inputHour.value != null) {
    const newHour = inputHour.value + (next === 'am' ? -12 : 12)
    inputHour.value = firstAllowedHour(newHour)
  }
  emit('update:period', next)
  commitValue()
}

/* ---------- 时间按钮 / 标题 ---------- */
const titleText = computed(() => props.title ?? config.value.locale.timePickerTitle)
const periodInTitle = computed(() => isAmPm.value && props.ampmInTitle && !props.hideHeader)

const hourDisplay = computed(() => {
  if (inputHour.value == null) return '--'
  return isAmPm.value ? pad(convert24to12(inputHour.value)) : pad(inputHour.value)
})
const minuteDisplay = computed(() => (inputMinute.value == null ? '--' : pad(inputMinute.value)))
const secondDisplay = computed(() => (inputSecond.value == null ? '--' : pad(inputSecond.value)))

const selectingLabel = computed(() => {
  const locale = config.value.locale
  if (selecting.value === SelectingTimes.Hour) return locale.timePickerHour
  if (selecting.value === SelectingTimes.Minute) return locale.timePickerMinute
  return locale.timePickerSecond
})

const clockValueText = computed(
  () => `${selectingLabel.value} ${String(clockConfig.value.format(displayedValue.value))}`
)

function onSelectPart(part: SelectingTime): void {
  if (props.disabled) return
  selecting.value = part
}

/* ---------- 表盘：刻度点击 / 拖动 / 滚轮 / 键盘 ---------- */
function onTickClick(tick: ClockTick): void {
  if (props.disabled || props.readonly || tick.isDisabled) return
  onClockChange(tick.value)
}

/** 刻度上的 pointerdown 只用于阻止表盘开始拖动，真正的选择在 click 里 */
function onTickPointerDown(): void {
  /* noop */
}

const clockRef = ref<HTMLDivElement | null>(null)
const innerRef = ref<HTMLDivElement | null>(null)
const lastPointerValue = ref<number | null>(null)
let dragging = false

function euclidean(p0: { x: number; y: number }, p1: { x: number; y: number }): number {
  const dx = p1.x - p0.x
  const dy = p1.y - p0.y
  return Math.sqrt(dx * dx + dy * dy)
}

/** 角度公式移植 Vuetify VTimePickerClock.angle（0° 在 12 点方向，顺时针） */
function pointAngle(center: { x: number; y: number }, p1: { x: number; y: number }): number {
  const value = 2 * Math.atan2(p1.y - center.y - euclidean(center, p1), p1.x - center.x)
  return Math.abs((value * 180) / Math.PI)
}

function angleToValue(angle: number, insideClick: boolean): number {
  const cfg = clockConfig.value
  const value =
    ((Math.round(angle / cfg.degreesPerUnit) + (insideClick ? cfg.roundCount : 0)) % cfg.count) +
    cfg.min
  if (angle < 360 - cfg.degreesPerUnit / 2) return value
  return insideClick ? cfg.max - cfg.roundCount + 1 : cfg.min
}

function updateFromPoint(clientX: number, clientY: number): void {
  const clockEl = clockRef.value
  const innerEl = innerRef.value
  if (!clockEl || !innerEl) return
  const rect = clockEl.getBoundingClientRect()
  const innerRect = innerEl.getBoundingClientRect()
  if (!rect.width) return
  const cfg = clockConfig.value
  const center = { x: rect.width / 2, y: -rect.width / 2 }
  const coords = { x: clientX - rect.left, y: rect.top - clientY }
  const handAngle = (Math.round(pointAngle(center, coords)) + 360) % 360
  const insideClick =
    cfg.double &&
    euclidean(center, coords) < (innerRect.width + innerRect.width * INNER_RADIUS_SCALE) / 4
  const checksCount = Math.ceil(15 / cfg.degreesPerUnit)
  for (let i = 0; i < checksCount; i++) {
    let value = angleToValue(handAngle + i * cfg.degreesPerUnit, insideClick)
    if (clockAllowed(value)) {
      lastPointerValue.value = value
      setSelectingValue(value)
      return
    }
    value = angleToValue(handAngle - i * cfg.degreesPerUnit, insideClick)
    if (clockAllowed(value)) {
      lastPointerValue.value = value
      setSelectingValue(value)
      return
    }
  }
}

function removeWindowListeners(): void {
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onWindowPointerMove)
  window.removeEventListener('pointerup', onWindowPointerUp)
  window.removeEventListener('pointercancel', onWindowPointerUp)
}

function onWindowPointerMove(event: PointerEvent): void {
  if (!dragging) return
  event.preventDefault()
  updateFromPoint(event.clientX, event.clientY)
}

function onWindowPointerUp(): void {
  removeWindowListeners()
  if (!dragging) return
  dragging = false
  const value = lastPointerValue.value
  lastPointerValue.value = null
  if (value != null && clockAllowed(value)) onClockChange(value)
}

function onClockPointerDown(event: PointerEvent): void {
  if (props.disabled || props.readonly) return
  if (typeof event.button === 'number' && event.button > 0) return
  event.preventDefault()
  dragging = true
  lastPointerValue.value = null
  updateFromPoint(event.clientX, event.clientY)
  if (typeof window === 'undefined') return
  window.addEventListener('pointermove', onWindowPointerMove)
  window.addEventListener('pointerup', onWindowPointerUp)
  window.addEventListener('pointercancel', onWindowPointerUp)
}

function onClockWheel(event: WheelEvent): void {
  if (!props.scrollable || props.disabled || props.readonly) return
  event.preventDefault()
  const cfg = clockConfig.value
  const delta = Math.sign(-event.deltaY || 1)
  const start = displayedValue.value
  let value = start
  do {
    value += delta
    value = ((value - cfg.min + cfg.count) % cfg.count) + cfg.min
  } while (!clockAllowed(value) && value !== start)
  if (value !== start) commitSelecting(value)
}

const tickValues = computed<number[]>(() => {
  const cfg = clockConfig.value
  const values: number[] = []
  for (let value = cfg.min; value <= cfg.max; value += cfg.step) values.push(value)
  return values
})

function stepClock(delta: 1 | -1): void {
  const values = tickValues.value
  if (values.length === 0) return
  const current = displayedValue.value
  let index = values.indexOf(current)
  if (index === -1) {
    let best = Infinity
    values.forEach((value, i) => {
      const distance = Math.abs(value - current)
      if (distance < best) {
        best = distance
        index = i
      }
    })
  }
  for (let i = 1; i <= values.length; i++) {
    const candidate = values[(index + delta * i + values.length * 100) % values.length]!
    if (clockAllowed(candidate)) {
      commitSelecting(candidate)
      return
    }
  }
}

function stepClockToEdge(edge: 'first' | 'last'): void {
  const values = edge === 'first' ? tickValues.value : [...tickValues.value].reverse()
  const next = values.find((value) => clockAllowed(value))
  if (next != null) commitSelecting(next)
}

function onClockKeydown(event: KeyboardEvent): void {
  if (props.disabled || props.readonly) return
  if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
    event.preventDefault()
    stepClock(1)
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
    event.preventDefault()
    stepClock(-1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    stepClockToEdge('first')
  } else if (event.key === 'End') {
    event.preventDefault()
    stepClockToEdge('last')
  }
}

onBeforeUnmount(removeWindowListeners)

/* ---------- 根样式 ---------- */
const resolvedElevation = computed(() => {
  const level = Number(props.elevation)
  return Number.isInteger(level) && level >= 0 && level <= 24 ? level : 2
})

const rootStyle = computed(
  () =>
    ({
      ...(buildAccentStyle('time-picker', props.color) ?? {}),
      '--vt-time-picker-elevation':
        resolvedElevation.value > 0 ? `var(--vt-elevation-${resolvedElevation.value})` : 'none'
    }) as CSSProperties
)
</script>

<template>
  <div
    v-bind="$attrs"
    class="vt-time-picker"
    data-vt-part="time-picker"
    :data-format="format"
    :data-selecting="selectingName"
    :data-disabled="disabled ? '' : undefined"
    :data-readonly="readonly ? '' : undefined"
    :data-elevation="resolvedElevation"
    :style="rootStyle"
  >
    <div v-if="!hideHeader" class="vt-time-picker__header" data-vt-part="time-picker-header">
      <div
        v-if="titleText || $slots.title"
        class="vt-time-picker__title"
        data-vt-part="time-picker-title"
      >
        <slot name="title">{{ titleText }}</slot>
      </div>
      <div
        v-if="periodInTitle"
        class="vt-time-picker__ampm"
        data-vt-part="time-picker-ampm"
        role="group"
        :aria-label="config.locale.timePickerPeriodLabel"
      >
        <button
          type="button"
          class="vt-time-picker__ampm-btn vt-time-picker__ampm-btn--am"
          data-vt-part="time-picker-am"
          :data-selected="period === 'am' ? '' : undefined"
          :aria-pressed="period === 'am' ? 'true' : 'false'"
          :disabled="disabled"
          @click="setPeriod('am')"
        >
          {{ config.locale.timePickerAm }}
        </button>
        <button
          type="button"
          class="vt-time-picker__ampm-btn vt-time-picker__ampm-btn--pm"
          data-vt-part="time-picker-pm"
          :data-selected="period === 'pm' ? '' : undefined"
          :aria-pressed="period === 'pm' ? 'true' : 'false'"
          :disabled="disabled"
          @click="setPeriod('pm')"
        >
          {{ config.locale.timePickerPm }}
        </button>
      </div>
    </div>

    <div class="vt-time-picker__controls" data-vt-part="time-picker-controls">
      <div
        class="vt-time-picker__time"
        :data-with-seconds="useSeconds ? '' : undefined"
        data-vt-part="time-picker-time"
      >
        <button
          type="button"
          class="vt-time-picker__time-btn"
          data-vt-part="time-picker-hour"
          :data-selected="selecting === SelectingTimes.Hour ? '' : undefined"
          :aria-pressed="selecting === SelectingTimes.Hour ? 'true' : 'false'"
          :aria-label="`${config.locale.timePickerHour} ${hourDisplay}`"
          :disabled="disabled"
          @click="onSelectPart(SelectingTimes.Hour)"
        >
          {{ hourDisplay }}
        </button>
        <span class="vt-time-picker__separator" aria-hidden="true">:</span>
        <button
          type="button"
          class="vt-time-picker__time-btn"
          data-vt-part="time-picker-minute"
          :data-selected="selecting === SelectingTimes.Minute ? '' : undefined"
          :aria-pressed="selecting === SelectingTimes.Minute ? 'true' : 'false'"
          :aria-label="`${config.locale.timePickerMinute} ${minuteDisplay}`"
          :disabled="disabled"
          @click="onSelectPart(SelectingTimes.Minute)"
        >
          {{ minuteDisplay }}
        </button>
        <template v-if="useSeconds">
          <span class="vt-time-picker__separator" aria-hidden="true">:</span>
          <button
            type="button"
            class="vt-time-picker__time-btn"
            data-vt-part="time-picker-second"
            :data-selected="selecting === SelectingTimes.Second ? '' : undefined"
            :aria-pressed="selecting === SelectingTimes.Second ? 'true' : 'false'"
            :aria-label="`${config.locale.timePickerSecond} ${secondDisplay}`"
            :disabled="disabled"
            @click="onSelectPart(SelectingTimes.Second)"
          >
            {{ secondDisplay }}
          </button>
        </template>
      </div>

      <div
        v-if="isAmPm && !periodInTitle"
        class="vt-time-picker__ampm"
        data-vt-part="time-picker-ampm"
        role="group"
        :aria-label="config.locale.timePickerPeriodLabel"
      >
        <button
          type="button"
          class="vt-time-picker__ampm-btn vt-time-picker__ampm-btn--am"
          data-vt-part="time-picker-am"
          :data-selected="period === 'am' ? '' : undefined"
          :aria-pressed="period === 'am' ? 'true' : 'false'"
          :disabled="disabled"
          @click="setPeriod('am')"
        >
          {{ config.locale.timePickerAm }}
        </button>
        <button
          type="button"
          class="vt-time-picker__ampm-btn vt-time-picker__ampm-btn--pm"
          data-vt-part="time-picker-pm"
          :data-selected="period === 'pm' ? '' : undefined"
          :aria-pressed="period === 'pm' ? 'true' : 'false'"
          :disabled="disabled"
          @click="setPeriod('pm')"
        >
          {{ config.locale.timePickerPm }}
        </button>
      </div>
    </div>

    <div class="vt-time-picker__clock-container">
      <div
        ref="clockRef"
        class="vt-time-picker__clock"
        data-vt-part="time-picker-clock"
        role="slider"
        :tabindex="disabled ? -1 : 0"
        :aria-label="selectingLabel"
        :aria-valuemin="clockConfig.min"
        :aria-valuemax="clockConfig.max"
        :aria-valuenow="displayedValue"
        :aria-valuetext="clockValueText"
        :aria-disabled="disabled ? 'true' : undefined"
        :aria-readonly="readonly ? 'true' : undefined"
        @keydown="onClockKeydown"
        @pointerdown="onClockPointerDown"
        @wheel="onClockWheel"
      >
        <div ref="innerRef" class="vt-time-picker__clock-inner" aria-hidden="true">
          <div
            class="vt-time-picker__hand"
            data-vt-part="time-picker-hand"
            :data-inner="isInnerValue(displayedValue) ? '' : undefined"
            :style="handStyle"
          />
          <span
            v-for="tick in clockTicks"
            :key="tick.value"
            class="vt-time-picker__clock-item"
            data-vt-part="time-picker-clock-item"
            :data-value="tick.value"
            :data-active="tick.active ? '' : undefined"
            :data-inner="tick.inner ? '' : undefined"
            :data-disabled="tick.isDisabled ? '' : undefined"
            :style="{ left: tick.left, top: tick.top }"
            @pointerdown.stop="onTickPointerDown"
            @click.stop="onTickClick(tick)"
          >
            <span>{{ tick.text }}</span>
          </span>
        </div>
      </div>
    </div>

    <div v-if="$slots.actions" class="vt-time-picker__actions" data-vt-part="time-picker-actions">
      <slot name="actions" />
    </div>
  </div>
</template>
