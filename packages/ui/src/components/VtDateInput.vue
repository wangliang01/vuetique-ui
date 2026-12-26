<script setup lang="ts">
/**
 * VtDateInput —— 表单日期输入（对齐 Vuetify 3.6 labs VDateInput 的核心子集）。
 *
 * 组成：VtTextField（显示格式化文本、可手输、label / rules / clearable 等表单属性透传）
 *     + VtMenu（底部弹出）+ VtDatePicker（hideHeader 默认 true、weeksInMonth 默认 dynamic）。
 * 行为对齐 Vuetify：
 *   - 点击输入框 / 前置图标打开面板；草稿模式：面板内选择先进入草稿，点「确定」才写回 v-model，
 *     「取消」/ 点外 / Esc 丢弃草稿；hideActions 时选中即写回（单选立即关闭，多选 / 区间保持打开）。
 *   - Enter：面板关闭时打开；面板打开时解析输入框文本（YYYY-MM-DD、YYYY/M/D、YYYY.M.D、YYYY年M月D日）并写回。
 *   - 显示文本：单选 keyboardDate；multiple=true / 数字 → locale.datePickerItemsSelected；
 *     range → `起始 - 结束`。
 * 未包含：Vuetify 的 VConfirmEdit 通用封装、日历图标以外的键盘输入模式切换。
 * 样式见 styles/date-input.css。
 */
import { computed, nextTick, ref, useAttrs, watch, type ComponentPublicInstance } from 'vue'
import VtBtn from './VtBtn.vue'
import VtDatePicker from './VtDatePicker.vue'
import VtMenu from './VtMenu.vue'
import VtTextField from './VtTextField.vue'
import { useConfig } from '@vuetique/core'
import { defaultIcons } from '../icons'
import { formatDate, parseDateInput, toDateArray } from '../utils/date'

defineOptions({ name: 'VtDateInput', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 选中日期：Date（单选）/ Date[]（多选、区间）/ 可解析字符串；不传为非受控 */
    modelValue?: Date | Date[] | string | number | null
    /** 多选：true（不限）/ 数字（上限）/ 'range'（区间） */
    multiple?: boolean | number | string
    min?: Date | string | number | null
    max?: Date | string | number | null
    allowedDates?: (Date | string | number)[] | ((date: Date) => boolean)
    displayValue?: Date | string | number | null
    disabled?: boolean
    readonly?: boolean
    /** 强调色：语义色或任意 CSS 颜色，默认 primary */
    color?: string
    /** 隐藏「取消 / 确定」操作栏：选中即写回（单选立即关闭面板） */
    hideActions?: boolean
    /** 隐藏选择器的标题与头部（Vuetify VDateInput 默认 true） */
    hideHeader?: boolean
    showWeek?: boolean
    showAdjacentMonths?: boolean
    hideWeekdays?: boolean
    /** dynamic：按需 4–6 行（Vuetify VDateInput 默认）；static：固定 6 行 */
    weeksInMonth?: 'static' | 'dynamic'
    firstDayOfWeek?: number | string
    /** 格式化与星期名使用的 BCP 47 地区码 */
    locale?: string
    /** 前置图标，默认日历图标 */
    prependIcon?: string
    /** 「确定」按钮文案，默认取 locale.datePickerOk */
    okText?: string
    /** 「取消」按钮文案，默认取 locale.datePickerCancel */
    cancelText?: string
    /** 输入框占位文本，默认取 locale.dateInputPlaceholder */
    placeholder?: string
    /** 选择器标题，默认取 locale.datePickerTitle */
    title?: string
  }>(),
  {
    modelValue: undefined,
    multiple: false,
    min: null,
    max: null,
    allowedDates: undefined,
    displayValue: null,
    disabled: false,
    readonly: false,
    color: 'primary',
    hideActions: false,
    hideHeader: true,
    showWeek: false,
    showAdjacentMonths: false,
    hideWeekdays: false,
    weeksInMonth: 'dynamic',
    firstDayOfWeek: undefined,
    locale: 'zh-CN',
    prependIcon: defaultIcons.calendar,
    okText: undefined,
    cancelText: undefined,
    placeholder: undefined,
    title: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: Date | Date[] | null]
}>()

const config = useConfig()
const attrs = useAttrs()
const fieldRef = ref<ComponentPublicInstance | null>(null)

/* ---------- 当前值（受控 / 非受控） ---------- */
const isControlled = computed(() => props.modelValue !== undefined)
const internalModel = ref<unknown>(props.multiple ? [] : null)
watch(
  () => props.modelValue,
  (value) => {
    if (isControlled.value) internalModel.value = value
  }
)
const currentModel = computed<unknown>(() =>
  isControlled.value ? props.modelValue : internalModel.value
)

function commitValue(value: unknown): void {
  const normalized = value === undefined ? null : value
  if (!isControlled.value) internalModel.value = normalized
  emit('update:modelValue', normalized as Date | Date[] | null)
}

function toPickerValue(value: unknown): Date | Date[] | undefined {
  const list = toDateArray(value)
  if (list.length === 0) return undefined
  if (props.multiple === 'range' || props.multiple) return list
  return list[0]
}

/* ---------- 显示文本 ---------- */
const itemsSelectedText = computed(() =>
  config.value.locale.datePickerItemsSelected.replace(
    '{0}',
    String(toDateArray(currentModel.value).length)
  )
)

const displayText = computed<string>(() => {
  const list = toDateArray(currentModel.value)
  if (list.length === 0) return ''
  if (props.multiple === 'range') {
    const start = list[0]!
    const end = list[list.length - 1]!
    return `${formatDate(start, 'keyboardDate', props.locale)} - ${formatDate(end, 'keyboardDate', props.locale)}`
  }
  if (props.multiple) return itemsSelectedText.value
  return formatDate(list[0]!, 'keyboardDate', props.locale)
})

/** 输入框文本：允许用户手输，提交或关闭后与 displayText 同步 */
const textValue = ref(displayText.value)
watch(displayText, (next) => {
  textValue.value = next
})

async function syncTextToDisplay(): Promise<void> {
  await nextTick()
  textValue.value = displayText.value
}

/* ---------- 菜单与草稿 ---------- */
const menuOpen = ref(false)
const draft = ref<Date | Date[] | undefined>(undefined)

const pickerModel = computed<Date | Date[] | undefined>(() =>
  props.hideActions ? toPickerValue(currentModel.value) : draft.value
)

function openMenu(): void {
  if (props.disabled || props.readonly || menuOpen.value) return
  draft.value = toPickerValue(currentModel.value)
  menuOpen.value = true
}

function closeMenu(): void {
  if (!menuOpen.value) return
  menuOpen.value = false
}

function onMenuModel(next: boolean): void {
  if (next) openMenu()
  else closeMenu()
}

function onPickerUpdate(value: Date | Date[] | undefined): void {
  if (props.hideActions) {
    commitValue(value)
    if (!props.multiple) closeMenu()
    void syncTextToDisplay()
    return
  }
  draft.value = value
}

function onConfirm(): void {
  commitValue(draft.value)
  closeMenu()
  void syncTextToDisplay()
}

function onCancel(): void {
  closeMenu()
  void syncTextToDisplay()
}

/* ---------- 输入框交互 ---------- */
function onFieldInput(next: string | null): void {
  if (next === null) {
    textValue.value = ''
    commitValue(props.multiple ? [] : null)
    return
  }
  textValue.value = next
}

function commitTypedText(text: string): void {
  const parsed = parseDateInput(text)
  closeMenu()
  if (parsed) commitValue(parsed)
  void syncTextToDisplay()
}

function onFieldKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Enter' || props.disabled || props.readonly) return
  if (!menuOpen.value) {
    event.preventDefault()
    openMenu()
    return
  }
  event.preventDefault()
  commitTypedText(textValue.value)
}

function onOpenClick(): void {
  openMenu()
}

const okLabel = computed(() => props.okText ?? config.value.locale.datePickerOk)
const cancelLabel = computed(() => props.cancelText ?? config.value.locale.datePickerCancel)
const placeholderText = computed(
  () => props.placeholder ?? config.value.locale.dateInputPlaceholder
)

/* ---------- 透传给 VtTextField 的属性（class / style 留在外层包装） ---------- */
const textFieldAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})

const fieldBindings = computed(() => ({
  ...textFieldAttrs.value,
  'onClick:prepend': onOpenClick
}))
</script>

<template>
  <div
    class="vt-date-input"
    :class="$attrs.class"
    :style="$attrs.style as any"
    data-vt-part="date-input"
    :data-disabled="disabled ? '' : undefined"
    :data-readonly="readonly ? '' : undefined"
    :data-open="menuOpen ? '' : undefined"
  >
    <VtTextField
      ref="fieldRef"
      v-bind="fieldBindings"
      :model-value="textValue"
      :color="color"
      :disabled="disabled"
      :readonly="readonly"
      :prepend-icon="prependIcon"
      :placeholder="placeholderText"
      @update:model-value="onFieldInput"
      @keydown="onFieldKeydown"
      @click:control="onOpenClick"
    />

    <VtMenu
      :model-value="menuOpen"
      :activator="fieldRef"
      :open-on-click="false"
      :close-on-content-click="false"
      :disabled="disabled || readonly"
      location="bottom start"
      :offset="4"
      min-width="0"
      content-class="vt-date-input__menu"
      @update:model-value="onMenuModel"
    >
      <VtDatePicker
        :model-value="pickerModel"
        :multiple="multiple"
        :min="min"
        :max="max"
        :allowed-dates="allowedDates"
        :display-value="displayValue"
        :disabled="disabled"
        :readonly="readonly"
        :color="color"
        :title="title"
        :hide-header="hideHeader"
        :show-week="showWeek"
        :show-adjacent-months="showAdjacentMonths"
        :hide-weekdays="hideWeekdays"
        :weeks-in-month="weeksInMonth"
        :first-day-of-week="firstDayOfWeek"
        :locale="locale"
        :elevation="0"
        class="vt-date-input__picker"
        @update:model-value="onPickerUpdate"
      >
        <template v-if="!hideActions" #actions>
          <VtBtn
            variant="text"
            color="medium-emphasis"
            class="vt-date-input__action-cancel"
            @click="onCancel"
          >
            {{ cancelLabel }}
          </VtBtn>
          <VtBtn variant="text" :color="color" class="vt-date-input__action-ok" @click="onConfirm">
            {{ okLabel }}
          </VtBtn>
        </template>
      </VtDatePicker>
    </VtMenu>
  </div>
</template>
