<script setup lang="ts">
/**
 * VtDatePicker —— 日期选择器（对齐 Vuetify 3.6 VDatePicker 的核心子集，API 词汇一一对应）。
 *
 * 覆盖：月历（首日按 locale / firstDayOfWeek、weekdays 过滤、weeksInMonth static|dynamic、showWeek、
 * hideWeekdays、showAdjacentMonths）、单选 / 多选（multiple=true | 数量上限）/ 区间（multiple='range'）、
 * min / max / allowedDates、displayValue、月份与年份视图（viewMode month | months | year，
 * 双向 update:viewMode / update:month / update:year）、header / title / hideHeader、
 * 插槽 title / header / actions、color（语义色或任意 CSS 颜色）、elevation、disabled、readonly。
 * 键盘：方向键 / Home / End / PageUp / PageDown（+Shift 切年），月视图内 roving tabindex。
 * 未包含：landscape 布局、Vuetify 的过渡动画、header 的 prepend / append 插槽。
 * 样式见 styles/date-picker.css。
 */
import { computed, nextTick, ref, watch, type CSSProperties } from 'vue'
import { useConfig, useControllableState } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import { buildAccentStyle } from '../utils/accent'
import {
  addDays,
  endOfDay,
  endOfMonth,
  formatDate,
  getDiffDays,
  getMonthWeeks,
  getWeekNumber,
  getWeekdays,
  isAfterDay,
  isSameDay,
  isSameMonth,
  isValidDate,
  parseDate,
  resolveFirstDayOfWeek,
  startOfDay,
  startOfMonth,
  toDateArray,
  toISODate
} from '../utils/date'

defineOptions({ name: 'VtDatePicker', inheritAttrs: false })

type DatePickerViewMode = 'month' | 'months' | 'year'

interface DayItem {
  date: Date
  iso: string
  day: string
  label: string
  isAdjacent: boolean
  isHidden: boolean
  isSelected: boolean
  isToday: boolean
  isDisabled: boolean
}

const props = withDefaults(
  defineProps<{
    /** 选中日期：单选 Date（或可解析的字符串/时间戳），多选 / 区间为 Date[]；不传为非受控 */
    modelValue?: Date | Date[] | string | number | null
    /** 多选：true（不限）/ 数字（最多选几个）/ 'range'（区间，输出含中间所有日期） */
    multiple?: boolean | number | string
    /** 最小可选日期（按天比较，忽略时分秒） */
    min?: Date | string | number | null
    /** 最大可选日期（按天比较，忽略时分秒） */
    max?: Date | string | number | null
    /** 允许选择的日期：日期数组或 (date) => boolean；未选模型时也用于决定初始视图 */
    allowedDates?: (Date | string | number)[] | ((date: Date) => boolean)
    /** 未选值时的初始显示日期（决定默认月份，对齐 Vuetify displayValue） */
    displayValue?: Date | string | number | null
    /** 当前月份 0–11；可 v-model:month 受控 */
    month?: number | string
    /** 当前年份；可 v-model:year 受控 */
    year?: number | string
    /** 视图：month 月历 / months 月份选择 / year 年份选择；可 v-model:view-mode 受控 */
    viewMode?: DatePickerViewMode
    /** 未选日期时头部显示的文案，默认取 locale.datePickerHeader */
    header?: string
    /** 标题，默认取 locale.datePickerTitle */
    title?: string
    /** 隐藏标题与头部区域 */
    hideHeader?: boolean
    disabled?: boolean
    /** 只读：不可选择日期（仍可翻页查看） */
    readonly?: boolean
    /** 强调色：语义色（primary / secondary / success / info / warning / danger / error）或任意 CSS 颜色，默认 primary */
    color?: string
    /** 同时显示相邻月份的日期 */
    showAdjacentMonths?: boolean
    /** 显示周序号列 */
    showWeek?: boolean
    /** 隐藏星期表头 */
    hideWeekdays?: boolean
    /** 要显示的星期（0=周日 … 6=周六），默认全部 */
    weekdays?: number[]
    /** 每周第一天（0=周日 … 6=周六）；不传时按 locale 推导（zh-CN 为周一） */
    firstDayOfWeek?: number | string
    /** static：月历固定 6 行（42 天）；dynamic：按需 4–6 行；默认 static（对齐 Vuetify VDatePicker） */
    weeksInMonth?: 'static' | 'dynamic'
    prevIcon?: string
    nextIcon?: string
    modeIcon?: string
    /** 阴影档位 0–24，默认 2 */
    elevation?: number | string
    /** 格式化与星期名使用的 BCP 47 地区码 */
    locale?: string
  }>(),
  {
    modelValue: undefined,
    multiple: false,
    min: null,
    max: null,
    allowedDates: undefined,
    displayValue: null,
    month: undefined,
    year: undefined,
    viewMode: undefined,
    header: undefined,
    title: undefined,
    hideHeader: false,
    disabled: false,
    readonly: false,
    color: 'primary',
    showAdjacentMonths: false,
    showWeek: false,
    hideWeekdays: false,
    weekdays: () => [0, 1, 2, 3, 4, 5, 6],
    firstDayOfWeek: undefined,
    weeksInMonth: 'static',
    prevIcon: defaultIcons.prev,
    nextIcon: defaultIcons.next,
    modeIcon: defaultIcons.subgroup,
    elevation: 2,
    locale: 'zh-CN'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: Date | Date[] | undefined]
  'update:viewMode': [mode: DatePickerViewMode]
  'update:month': [month: number]
  'update:year': [year: number]
}>()

const config = useConfig()
const todayDate = new Date()

/* ---------- 选中值（受控 / 非受控） ---------- */
const isControlled = computed(() => props.modelValue !== undefined)
const internalModel = ref<Date[]>(toDateArray(props.modelValue))
watch(
  () => props.modelValue,
  (value) => {
    internalModel.value = toDateArray(value)
  }
)
const selectedDates = computed<Date[]>(() =>
  isControlled.value ? toDateArray(props.modelValue) : internalModel.value
)

const multipleMode = computed<'single' | 'multiple' | 'range'>(() => {
  if (props.multiple === 'range') return 'range'
  return props.multiple ? 'multiple' : 'single'
})

function parseMaxCount(value: boolean | number | string): number {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value
  if (typeof value === 'string' && value !== 'range') {
    const parsed = Number(value)
    if (Number.isFinite(parsed) && parsed > 0) return parsed
  }
  return Infinity
}
const maxCount = computed(() => parseMaxCount(props.multiple))
const atMax = computed(() => selectedDates.value.length >= maxCount.value)

/* ---------- min / max / allowedDates ---------- */
const minDate = computed(() => parseDate(props.min))
const maxDate = computed(() => parseDate(props.max))
const allowedDateList = computed<Date[] | null>(() => {
  if (!Array.isArray(props.allowedDates)) return null
  return props.allowedDates
    .map((date) => parseDate(date))
    .filter((date): date is Date => date !== null)
})

function isDateDisabled(date: Date): boolean {
  if (props.disabled) return true
  if (minDate.value && isAfterDay(minDate.value, date)) return true
  if (maxDate.value && isAfterDay(date, maxDate.value)) return true
  if (allowedDateList.value) {
    if (allowedDateList.value.length > 0) {
      return !allowedDateList.value.some((allowed) => isSameDay(allowed, date))
    }
    return false
  }
  if (typeof props.allowedDates === 'function') return !props.allowedDates(date)
  return false
}

/* ---------- 视图状态：月份 / 年份 / viewMode ---------- */
function initialDisplayDate(): Date {
  const candidates: unknown[] = [
    props.displayValue,
    selectedDates.value[0],
    minDate.value,
    allowedDateList.value?.[0]
  ]
  for (const candidate of candidates) {
    const date = parseDate(candidate)
    if (date) return date
  }
  return new Date()
}

function toOptionalNumber(value: number | string | undefined): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

const initialDate = initialDisplayDate()

const [monthValue, setMonthValue] = useControllableState<number>({
  prop: () => toOptionalNumber(props.month),
  defaultProp: initialDate.getMonth(),
  onChange: (next) => emit('update:month', next)
})

const [yearValue, setYearValue] = useControllableState<number>({
  prop: () => toOptionalNumber(props.year),
  defaultProp: initialDate.getFullYear(),
  onChange: (next) => emit('update:year', next)
})

const [viewMode, setViewMode] = useControllableState<DatePickerViewMode>({
  prop: () => props.viewMode,
  defaultProp: 'month',
  onChange: (next) => emit('update:viewMode', next)
})

const monthStart = computed(() => new Date(yearValue.value, monthValue.value, 1))
const controlsText = computed(() => formatDate(monthStart.value, 'monthAndYear', props.locale))

// 选中的最后一天变化时，视图跟随切到该月 / 该年（对齐 Vuetify watch(model)）
watch(selectedDates, (value) => {
  if (value.length === 0) return
  const last = value[value.length - 1]!
  if (last.getMonth() !== monthValue.value) setMonthValue(last.getMonth())
  if (last.getFullYear() !== yearValue.value) setYearValue(last.getFullYear())
})

/* ---------- 头部 ---------- */
const headerText = computed(() => {
  const list = selectedDates.value
  if (props.multiple && list.length > 1) {
    return config.value.locale.datePickerItemsSelected.replace('{0}', String(list.length))
  }
  const first = list[0]
  if (first && isValidDate(first)) return formatDate(first, 'normalDateWithWeekday', props.locale)
  return props.header ?? config.value.locale.datePickerHeader
})

const titleText = computed(() => props.title ?? config.value.locale.datePickerTitle)
const headerClickable = computed(() => viewMode.value !== 'month')

/* ---------- 控件按钮状态 ---------- */
const controlsDisabled = computed<string[]>(() => {
  if (props.disabled) return ['prev', 'next', 'text', 'mode']
  if (viewMode.value !== 'month') return ['prev', 'next']
  const targets: string[] = []
  if (minDate.value && isAfterDay(minDate.value, addDays(startOfMonth(monthStart.value), -1))) {
    targets.push('prev')
  }
  if (maxDate.value && isAfterDay(addDays(endOfMonth(monthStart.value), 1), maxDate.value)) {
    targets.push('next')
  }
  return targets
})

function isControlDisabled(name: 'prev' | 'next' | 'text' | 'mode'): boolean {
  return controlsDisabled.value.includes(name)
}

function onUpdateMonth(value: number): void {
  if (viewMode.value === 'months') setViewMode('month')
  setMonthValue(value)
}

function onUpdateYear(value: number): void {
  if (viewMode.value === 'year') setViewMode('month')
  setYearValue(value)
}

function onClickNext(): void {
  if (isControlDisabled('next')) return
  if (monthValue.value < 11) {
    setMonthValue(monthValue.value + 1)
  } else {
    setYearValue(yearValue.value + 1)
    setMonthValue(0)
  }
}

function onClickPrev(): void {
  if (isControlDisabled('prev')) return
  if (monthValue.value > 0) {
    setMonthValue(monthValue.value - 1)
  } else {
    setYearValue(yearValue.value - 1)
    setMonthValue(11)
  }
}

function onClickDate(): void {
  setViewMode('month')
}

function onClickMonth(): void {
  if (isControlDisabled('text')) return
  setViewMode(viewMode.value === 'months' ? 'month' : 'months')
}

function onClickYear(): void {
  if (isControlDisabled('mode')) return
  setViewMode(viewMode.value === 'year' ? 'month' : 'year')
}

function resolveIcon(icon: string): string {
  if (!icon.startsWith('$')) return icon
  const key = icon.slice(1) as keyof typeof defaultIcons
  return defaultIcons[key] ?? icon
}

const modeButtonLabel = computed(() =>
  viewMode.value === 'year'
    ? config.value.locale.datePickerSwitchMonth
    : config.value.locale.datePickerSwitchYear
)

/* ---------- 选中逻辑 ---------- */
function applySelection(next: Date[]): void {
  if (!isControlled.value) internalModel.value = next
  emit('update:modelValue', multipleMode.value === 'single' ? next[0] : next)
}

const rangeStart = ref<Date | null>(null)
const rangeStop = ref<Date | null>(null)

watch(
  selectedDates,
  (value) => {
    if (multipleMode.value !== 'range') return
    rangeStart.value = value[0] ? startOfDay(value[0]) : null
    rangeStop.value = value.length > 1 ? endOfDay(value[value.length - 1]!) : null
  },
  { immediate: true }
)

function onRangeClick(value: Date): void {
  const day = startOfDay(value)
  if (selectedDates.value.length === 0) {
    rangeStart.value = null
  } else if (selectedDates.value.length === 1) {
    rangeStart.value = startOfDay(selectedDates.value[0]!)
    rangeStop.value = null
  }
  if (!rangeStart.value) {
    rangeStart.value = day
    applySelection([rangeStart.value])
  } else if (!rangeStop.value) {
    if (isSameDay(day, rangeStart.value)) {
      rangeStart.value = null
      applySelection([])
      return
    }
    if (isAfterDay(rangeStart.value, day)) {
      rangeStop.value = endOfDay(rangeStart.value)
      rangeStart.value = day
    } else {
      rangeStop.value = endOfDay(day)
    }
    const diff = getDiffDays(rangeStop.value, rangeStart.value)
    const dates: Date[] = [rangeStart.value]
    for (let i = 1; i < diff; i++) dates.push(addDays(rangeStart.value, i))
    dates.push(rangeStop.value)
    applySelection(dates)
  } else {
    rangeStart.value = day
    rangeStop.value = null
    applySelection([day])
  }
}

function onMultipleClick(value: Date): void {
  const index = selectedDates.value.findIndex((date) => isSameDay(date, value))
  if (index === -1) {
    applySelection([...selectedDates.value, value])
  } else {
    applySelection(selectedDates.value.filter((_, i) => i !== index))
  }
}

function onDayClick(item: DayItem): void {
  if (props.disabled || props.readonly || item.isDisabled) return
  if (multipleMode.value === 'range') onRangeClick(item.date)
  else if (multipleMode.value === 'multiple') onMultipleClick(item.date)
  else applySelection([item.date])
}

/* ---------- 月历网格 ---------- */
const firstDay = computed(() => resolveFirstDayOfWeek(props.firstDayOfWeek, props.locale))

const normalizedWeekdays = computed<number[]>(() => {
  const list = (props.weekdays ?? [])
    .map((day) => Number(day))
    .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6)
  return list.length > 0 ? [...new Set(list)] : [0, 1, 2, 3, 4, 5, 6]
})
const weekdaySet = computed(() => new Set(normalizedWeekdays.value))

const weeks = computed(() => getMonthWeeks(monthStart.value, firstDay.value, props.weeksInMonth))
const weekNumbers = computed(() => weeks.value.map((week) => getWeekNumber(week[0]!)))

const weekdayHeaders = computed(() => {
  const narrow = getWeekdays(props.locale, firstDay.value, 'narrow')
  const long = getWeekdays(props.locale, firstDay.value, 'long')
  const names: string[] = []
  const titles: string[] = []
  for (let i = 0; i < 7; i++) {
    if (!weekdaySet.value.has((firstDay.value + i) % 7)) continue
    names.push(narrow[i] ?? '')
    titles.push(long[i] ?? '')
  }
  return { names, titles }
})

const displayWeeks = computed<DayItem[][]>(() =>
  weeks.value.map((week) =>
    week
      .filter((date) => weekdaySet.value.has(date.getDay()))
      .map((date) => {
        const isSelected = selectedDates.value.some((selected) => isSameDay(selected, date))
        const isAdjacent = !isSameMonth(date, monthStart.value)
        return {
          date,
          iso: toISODate(date),
          day: formatDate(date, 'dayOfMonth', props.locale),
          label: formatDate(date, 'fullDateWithWeekday', props.locale),
          isAdjacent,
          isHidden: isAdjacent && !props.showAdjacentMonths,
          isSelected,
          isToday: isSameDay(date, todayDate),
          isDisabled: isDateDisabled(date) || (atMax.value && !isSelected)
        }
      })
  )
)

/* ---------- 键盘导航（roving tabindex） ---------- */
const activeIso = ref<string | null>(null)

const visibleDayItems = computed(() => displayWeeks.value.flat().filter((item) => !item.isHidden))

const tabbableIso = computed<string | null>(() => {
  const items = visibleDayItems.value
  if (activeIso.value && items.some((item) => item.iso === activeIso.value)) return activeIso.value
  const fallback =
    items.find((item) => item.isSelected) ??
    items.find((item) => item.isToday) ??
    items.find((item) => !item.isAdjacent) ??
    items[0]
  return fallback?.iso ?? null
})

function onDayFocus(item: DayItem): void {
  activeIso.value = item.iso
}

const rootRef = ref<HTMLElement | null>(null)

async function focusDate(target: Date): Promise<void> {
  const iso = toISODate(target)
  activeIso.value = iso
  if (target.getFullYear() !== yearValue.value) setYearValue(target.getFullYear())
  if (target.getMonth() !== monthValue.value) setMonthValue(target.getMonth())
  await nextTick()
  rootRef.value?.querySelector<HTMLElement>(`[data-iso="${iso}"]`)?.focus()
}

function snapForward(date: Date): Date {
  let next = date
  for (let i = 0; i < 7 && !weekdaySet.value.has(next.getDay()); i++) next = addDays(next, 1)
  return next
}

function snapBackward(date: Date): Date {
  let next = date
  for (let i = 0; i < 7 && !weekdaySet.value.has(next.getDay()); i++) next = addDays(next, -1)
  return next
}

function stepVisible(date: Date, direction: 1 | -1): Date {
  return direction === 1 ? snapForward(addDays(date, 1)) : snapBackward(addDays(date, -1))
}

function startOfVisibleWeek(date: Date): Date {
  const offset = (date.getDay() - firstDay.value + 7) % 7
  return snapForward(addDays(date, -offset))
}

function endOfVisibleWeek(date: Date): Date {
  return snapBackward(addDays(startOfVisibleWeek(date), 6))
}

function addMonthsClamped(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay))
}

function onDayKeydown(event: KeyboardEvent, item: DayItem): void {
  if (props.disabled) return
  let target: Date | null = null
  switch (event.key) {
    case 'ArrowLeft':
      target = stepVisible(item.date, -1)
      break
    case 'ArrowRight':
      target = stepVisible(item.date, 1)
      break
    case 'ArrowUp':
      target = addDays(item.date, -7)
      break
    case 'ArrowDown':
      target = addDays(item.date, 7)
      break
    case 'Home':
      target = startOfVisibleWeek(item.date)
      break
    case 'End':
      target = endOfVisibleWeek(item.date)
      break
    case 'PageUp':
      target = addMonthsClamped(item.date, event.shiftKey ? -12 : -1)
      break
    case 'PageDown':
      target = addMonthsClamped(item.date, event.shiftKey ? 12 : 1)
      break
    default:
      return
  }
  if (!target) return
  event.preventDefault()
  void focusDate(target)
}

/* ---------- 月份 / 年份视图 ---------- */
const monthItems = computed(() =>
  Array.from({ length: 12 }, (_, value) => {
    const date = new Date(yearValue.value, value, 1)
    const isDisabled =
      Boolean(minDate.value && startOfMonth(minDate.value).getTime() > date.getTime()) ||
      Boolean(maxDate.value && date.getTime() > startOfMonth(maxDate.value).getTime())
    return {
      value,
      text: formatDate(date, 'monthShort', props.locale),
      isSelected: value === monthValue.value,
      isDisabled
    }
  })
)

const yearItems = computed(() => {
  const currentYear = todayDate.getFullYear()
  let minYear = currentYear - 100
  let maxYear = currentYear + 52
  if (minDate.value) minYear = minDate.value.getFullYear()
  if (maxDate.value) maxYear = maxDate.value.getFullYear()
  const items: { value: number; text: string; isSelected: boolean }[] = []
  for (let value = minYear; value <= maxYear; value++) {
    items.push({
      value,
      text: formatDate(new Date(value, 0, 1), 'year', props.locale),
      isSelected: value === yearValue.value
    })
  }
  return items
})

function selectMonth(month: number, isDisabled: boolean): void {
  if (props.disabled || isDisabled) return
  if (viewMode.value === 'months') setViewMode('month')
  if (month !== monthValue.value) setMonthValue(month)
}

function selectYear(year: number): void {
  if (props.disabled) return
  if (viewMode.value === 'year') setViewMode('month')
  if (year !== yearValue.value) setYearValue(year)
}

watch(viewMode, async (mode) => {
  if (mode !== 'year') return
  await nextTick()
  const el = rootRef.value?.querySelector<HTMLElement>(
    '[data-vt-part="date-picker-year"][data-selected]'
  )
  el?.scrollIntoView?.({ block: 'center' })
})

/* ---------- 根样式 ---------- */
const resolvedElevation = computed(() => {
  const level = Number(props.elevation)
  return Number.isInteger(level) && level >= 0 && level <= 24 ? level : 2
})

const rootStyle = computed(
  () =>
    ({
      ...(buildAccentStyle('date-picker', props.color) ?? {}),
      '--vt-date-picker-elevation':
        resolvedElevation.value > 0 ? `var(--vt-elevation-${resolvedElevation.value})` : 'none',
      '--vt-date-picker-columns': String(weekdayHeaders.value.names.length)
    }) as CSSProperties
)
</script>

<template>
  <div
    v-bind="$attrs"
    ref="rootRef"
    class="vt-date-picker"
    data-vt-part="date-picker"
    :data-view-mode="viewMode"
    :data-disabled="disabled ? '' : undefined"
    :data-readonly="readonly ? '' : undefined"
    :data-show-week="showWeek ? '' : undefined"
    :data-elevation="resolvedElevation"
    :style="rootStyle"
  >
    <div v-if="!hideHeader" class="vt-date-picker__header-wrap">
      <div
        v-if="titleText || $slots.title"
        class="vt-date-picker__title"
        data-vt-part="date-picker-title"
      >
        <slot name="title">{{ titleText }}</slot>
      </div>
      <div class="vt-date-picker__header" data-vt-part="date-picker-header">
        <slot name="header" :header="headerText">
          <button
            v-if="headerClickable"
            type="button"
            class="vt-date-picker__header-content"
            data-clickable
            :disabled="disabled"
            @click="onClickDate"
          >
            {{ headerText }}
          </button>
          <div v-else class="vt-date-picker__header-content">{{ headerText }}</div>
        </slot>
      </div>
    </div>

    <div class="vt-date-picker__controls" data-vt-part="date-picker-controls">
      <button
        type="button"
        class="vt-date-picker__month-btn"
        data-vt-part="date-picker-month-btn"
        :disabled="isControlDisabled('text')"
        @click="onClickMonth"
      >
        {{ controlsText }}
      </button>
      <button
        type="button"
        class="vt-date-picker__mode-btn"
        data-vt-part="date-picker-mode-btn"
        :disabled="isControlDisabled('mode')"
        :aria-label="modeButtonLabel"
        :aria-expanded="viewMode === 'year' ? 'true' : 'false'"
        @click="onClickYear"
      >
        <VtIcon :icon="resolveIcon(modeIcon)" size="20" />
      </button>
      <span class="vt-date-picker__spacer" />
      <div class="vt-date-picker__nav">
        <button
          type="button"
          class="vt-date-picker__nav-btn"
          data-vt-part="date-picker-prev"
          :disabled="isControlDisabled('prev')"
          :aria-label="config.locale.datePickerPrevMonth"
          @click="onClickPrev"
        >
          <VtIcon :icon="resolveIcon(prevIcon)" size="20" />
        </button>
        <button
          type="button"
          class="vt-date-picker__nav-btn"
          data-vt-part="date-picker-next"
          :disabled="isControlDisabled('next')"
          :aria-label="config.locale.datePickerNextMonth"
          @click="onClickNext"
        >
          <VtIcon :icon="resolveIcon(nextIcon)" size="20" />
        </button>
      </div>
    </div>

    <div
      v-if="viewMode === 'months'"
      class="vt-date-picker__months"
      data-vt-part="date-picker-months"
    >
      <div class="vt-date-picker__months-content" role="group" :aria-label="controlsText">
        <button
          v-for="item in monthItems"
          :key="item.value"
          type="button"
          class="vt-date-picker__option"
          data-vt-part="date-picker-month-option"
          :data-selected="item.isSelected ? '' : undefined"
          :aria-pressed="item.isSelected ? 'true' : 'false'"
          :disabled="item.isDisabled"
          @click="selectMonth(item.value, item.isDisabled)"
        >
          {{ item.text }}
        </button>
      </div>
    </div>

    <div
      v-else-if="viewMode === 'year'"
      class="vt-date-picker__years"
      data-vt-part="date-picker-years"
    >
      <div class="vt-date-picker__years-content" role="group" :aria-label="titleText">
        <button
          v-for="item in yearItems"
          :key="item.value"
          type="button"
          class="vt-date-picker__option"
          data-vt-part="date-picker-year"
          :data-selected="item.isSelected ? '' : undefined"
          :aria-pressed="item.isSelected ? 'true' : 'false'"
          @click="selectYear(item.value)"
        >
          {{ item.text }}
        </button>
      </div>
    </div>

    <div v-else class="vt-date-picker__month" data-vt-part="date-picker-month">
      <div v-if="showWeek" class="vt-date-picker__weeks" data-vt-part="date-picker-weeks">
        <div v-if="!hideWeekdays" class="vt-date-picker__week-cell" aria-hidden="true" />
        <div
          v-for="(week, weekIndex) in displayWeeks"
          :key="`week-${weekIndex}`"
          class="vt-date-picker__week-cell"
          data-vt-part="date-picker-week-number"
        >
          {{ weekNumbers[weekIndex] }}
        </div>
      </div>

      <div
        class="vt-date-picker__days"
        role="grid"
        :aria-label="controlsText"
        :aria-readonly="readonly ? 'true' : undefined"
        :aria-disabled="disabled ? 'true' : undefined"
        data-vt-part="date-picker-grid"
      >
        <div v-if="!hideWeekdays" class="vt-date-picker__row vt-date-picker__row--head" role="row">
          <div
            v-for="(name, index) in weekdayHeaders.names"
            :key="`weekday-${index}`"
            class="vt-date-picker__day vt-date-picker__weekday"
            role="columnheader"
            :aria-label="weekdayHeaders.titles[index]"
          >
            {{ name }}
          </div>
        </div>

        <div
          v-for="(week, weekIndex) in displayWeeks"
          :key="`row-${weekIndex}`"
          class="vt-date-picker__row"
          role="row"
        >
          <div
            v-for="item in week"
            :key="item.iso"
            class="vt-date-picker__day"
            role="gridcell"
            :aria-selected="item.isHidden ? undefined : item.isSelected ? 'true' : 'false'"
            :data-adjacent="item.isAdjacent ? '' : undefined"
            :data-selected="item.isSelected ? '' : undefined"
            :data-today="item.isToday ? '' : undefined"
            :data-hidden="item.isHidden ? '' : undefined"
          >
            <button
              v-if="!item.isHidden"
              type="button"
              class="vt-date-picker__day-btn"
              data-vt-part="date-picker-day"
              :data-iso="item.iso"
              :data-selected="item.isSelected ? '' : undefined"
              :data-today="item.isToday ? '' : undefined"
              :data-adjacent="item.isAdjacent ? '' : undefined"
              :data-disabled="item.isDisabled ? '' : undefined"
              :aria-label="item.label"
              :aria-current="item.isToday ? 'date' : undefined"
              :aria-disabled="item.isDisabled ? 'true' : undefined"
              :tabindex="item.iso === tabbableIso ? 0 : -1"
              @click="onDayClick(item)"
              @focus="onDayFocus(item)"
              @keydown="onDayKeydown($event, item)"
            >
              {{ item.day }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="$slots.actions" class="vt-date-picker__actions" data-vt-part="date-picker-actions">
      <slot name="actions" />
    </div>
  </div>
</template>
