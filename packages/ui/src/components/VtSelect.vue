<script setup lang="ts">
/**
 * VtSelect —— 对齐 Vuetify 3.6.13 VSelect 的常用子集（下拉选择，单选 / 多选 / chips / 插槽）。
 *
 * 交互由 @vuetique/core 的 SelectRoot / SelectTrigger / SelectContent / SelectItem 提供
 * （键盘、ARIA、浮层定位）；本组件负责 Vuetify 风格的外壳：label / hint / messages /
 * error-messages / 计数器外的前置后置图标、selection / chip / item / no-data / details 插槽、
 * 表单 rules 校验与 VtForm 注册。
 *
 * 样式见 styles/select.css，全部走 --vt-* 语义令牌与 data-* 钩子。
 */
import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useSlots,
  watch,
  type CSSProperties
} from 'vue'
import {
  SelectContent,
  SelectItem,
  SelectRoot,
  SelectTrigger,
  useConfig,
  useControllableState,
  useFormField,
  useVtId
} from '@vuetique/core'
import VtChip from './VtChip.vue'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import type { InputDensity } from './types'
import { useForm, type FormRegistration, type FormRule } from './formContext'
import { parseMenuLocation, parseMenuOffset, toCssUnit } from '../utils/menu'

defineOptions({ name: 'VtSelect', inheritAttrs: false })

type ItemField = string | string[] | ((item: unknown) => unknown)
type MenuProps = Record<string, unknown> & {
  location?: string
  offset?: number | string | [number | string, number | string]
  maxHeight?: number | string
  width?: number | string
  minWidth?: number | string
  maxWidth?: number | string
  class?: string | string[] | Record<string, boolean>
  contentClass?: string
  style?: CSSProperties
}
interface SelectItemData {
  key: string
  item: unknown
  /** 原始 item（Vuetify transformed item 的 raw） */
  raw: unknown
  title: string
  value: unknown
  disabled: boolean
}

const props = withDefaults(
  defineProps<{
    modelValue?: unknown
    defaultValue?: unknown
    open?: boolean
    defaultOpen?: boolean
    items?: unknown[]
    itemTitle?: ItemField
    itemValue?: ItemField
    multiple?: boolean
    chips?: boolean
    clearable?: boolean
    placeholder?: string
    menuProps?: MenuProps
    disabled?: boolean
    /** Vuetify return-object：v-model 提交整条原始 item，而不是 item-value */
    returnObject?: boolean
    name?: string
    required?: boolean
    size?: 'sm' | 'md' | 'lg'
    rules?: FormRule[]
    validateOn?: string
    error?: boolean
    /** 字段标签（显示在控件内，Vuetify label） */
    label?: string
    /** 密度（Vuetify density：default / comfortable / compact），透传为 data-density */
    density?: InputDensity
    /** chips 是否带关闭按钮；不传时沿用 chips */
    closableChips?: boolean
    /** 下拉箭头图标，默认 $dropdown；传空串隐藏 */
    menuIcon?: string
    /** 辅助说明：聚焦（或 persistent-hint）时显示在字段下方 */
    hint?: string
    persistentHint?: boolean
    messages?: string | string[]
    errorMessages?: string | string[]
    hideDetails?: boolean | 'auto'
    persistentPlaceholder?: boolean
    /** 前置 / 后置内部图标（与同名插槽并存） */
    prependInnerIcon?: string
    appendInnerIcon?: string
    /** 兼容 Vuetify 旧写法：require / mandatory 等同于 required */
    require?: boolean
    mandatory?: boolean
    /** 单行紧凑模式：不显示内置 label */
    singleLine?: boolean
    /** 前置 / 后置图标（显示在控件外侧，与同名插槽并存） */
    prependIcon?: string
    appendIcon?: string
    /** 外观变体：outlined（默认）/ filled / solo / plain / underlined */
    variant?: 'outlined' | 'filled' | 'solo' | 'plain' | 'underlined'
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
    open: undefined,
    defaultOpen: false,
    items: () => [],
    itemTitle: 'title',
    itemValue: 'value',
    multiple: false,
    chips: false,
    clearable: false,
    placeholder: undefined,
    menuProps: () => ({}),
    disabled: undefined,
    name: undefined,
    returnObject: false,
    required: undefined,
    size: 'md',
    rules: () => [],
    validateOn: undefined,
    error: undefined,
    label: undefined,
    density: undefined,
    closableChips: undefined,
    menuIcon: '$dropdown',
    hint: undefined,
    persistentHint: false,
    messages: () => [],
    errorMessages: () => [],
    hideDetails: undefined,
    persistentPlaceholder: false,
    prependInnerIcon: undefined,
    appendInnerIcon: undefined,
    require: false,
    mandatory: false,
    singleLine: false,
    prependIcon: undefined,
    appendIcon: undefined,
    variant: 'outlined'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  'update:open': [open: boolean]
  blur: [event: FocusEvent]
}>()

const attrs = useAttrs()
const slots = useSlots()
const field = useFormField()
const form = useForm()
const config = useConfig()
const fallbackId = useVtId('vt-select')
const internalErrors = ref<string[]>([])
const isPristine = ref(true)
const isFocused = ref(false)

const [selected, setSelected] = useControllableState<unknown>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue ?? (props.multiple ? [] : null),
  onChange: (value) => emit('update:modelValue', value)
})
const [menuOpen, setMenuOpen] = useControllableState<boolean>({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:open', value)
})

const selectId = computed(() =>
  typeof attrs.id === 'string' ? attrs.id : (field?.id.value ?? fallbackId)
)
const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => {
  if (props.required !== undefined) return props.required
  if (props.require || props.mandatory) return true
  return field?.required.value ?? false
})
const placeholderText = computed(() => props.placeholder ?? config.value.locale.selectPlaceholder)
const selectedValues = computed<unknown[]>(() => {
  if (props.multiple) return Array.isArray(selected.value) ? selected.value : []
  if (selected.value == null) return []
  if (selected.value === '' && !findItem('')) return []
  return [Array.isArray(selected.value) ? selected.value[0] : selected.value]
})

function getProperty(item: unknown, fieldName: ItemField): unknown {
  if (typeof fieldName === 'function') return fieldName(item)
  const path = Array.isArray(fieldName) ? fieldName : fieldName.split('.')
  let value = item
  for (const key of path) {
    if (value == null || (typeof value !== 'object' && typeof value !== 'string')) return undefined
    value = (value as Record<string, unknown>)[key]
  }
  return value
}

function deepEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true
  if (typeof left !== 'object' || typeof right !== 'object' || left === null || right === null) {
    return false
  }
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((item, index) => deepEqual(item, right[index]))
    )
  }
  const leftRecord = left as Record<string, unknown>
  const rightRecord = right as Record<string, unknown>
  const keys = Object.keys(leftRecord)
  return (
    keys.length === Object.keys(rightRecord).length &&
    keys.every((key) => deepEqual(leftRecord[key], rightRecord[key]))
  )
}

const itemData = computed<SelectItemData[]>(() =>
  props.items.map((item, index) => {
    const rawTitle = getProperty(item, props.itemTitle)
    const title = String(rawTitle ?? item ?? '')
    const rawValue = getProperty(item, props.itemValue)
    return {
      key: `vt-item-${index}`,
      item,
      raw: item,
      title,
      value: rawValue === undefined ? (rawTitle ?? item) : rawValue,
      disabled: Boolean(getProperty(item, 'disabled'))
    }
  })
)

function findItem(value: unknown): SelectItemData | undefined {
  const direct = itemData.value.find(
    (entry) => deepEqual(entry.value, value) || deepEqual(entry.raw, value)
  )
  if (direct || !value || typeof value !== 'object') return direct
  for (const field of [props.itemValue, props.itemTitle]) {
    if (field === undefined) continue
    const candidate = getProperty(value, field)
    if (candidate === undefined || (typeof candidate === 'object' && candidate !== null)) continue
    const hit = itemData.value.find(
      (entry) =>
        deepEqual(entry.value, candidate) ||
        deepEqual(entry.raw, candidate) ||
        deepEqual(getProperty(entry.raw, props.itemTitle), candidate)
    )
    if (hit) return hit
  }
  return undefined
}

const selectedItems = computed(() =>
  selectedValues.value.map((value) => {
    const entry = findItem(value)
    const fallbackTitle =
      value && typeof value === 'object' ? getProperty(value, props.itemTitle) : value
    return (
      entry ?? {
        key: '',
        item: value,
        raw: value,
        title: String(fallbackTitle ?? value ?? ''),
        value,
        disabled: false
      }
    )
  })
)
const selectionText = computed(() => selectedItems.value.map((item) => item.title).join(', '))
const hasSelection = computed(() => selectedValues.value.length > 0)
/** Vuetify hasChips：chips 或 chip 插槽都走 chip 渲染 */
const hasChips = computed(() => Boolean(props.chips || slots.chip))
/** 关闭按钮：closable-chips，不传时沿用 chips */
const isClosableChips = computed(() => props.closableChips ?? props.chips)
/** Vuetify：有 label 且未聚焦（且非 persistent-placeholder）时返回 undefined，不显示 placeholder */
const showPlaceholder = computed(
  () => !hasSelection.value && (!hasLabel.value || isFocused.value || props.persistentPlaceholder)
)
const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.label))
const showLabel = computed(() => hasLabel.value && !props.singleLine && !field?.labelId.value)

const rootValue = computed<string | string[]>(() => {
  const tokenFor = (value: unknown, index: number) => findItem(value)?.key ?? `vt-value-${index}`
  if (props.multiple) return selectedValues.value.map(tokenFor)
  return selectedValues.value.length > 0 ? tokenFor(selectedValues.value[0], 0) : ''
})

/** Vuetify 语义：selected 只保留被选中项（自定义 v-select 时的 selected 插槽参数） */
const hideSelected = computed(() => props.menuProps?.hideSelected === true)
const menuItems = computed(() =>
  hideSelected.value
    ? itemData.value.filter((entry) => !selectedValues.value.some((v) => deepEqual(v, entry.value)))
    : itemData.value
)

function setItemSelected(item: SelectItemData): void {
  const next = props.returnObject ? item.raw : item.value
  if (props.multiple) {
    const values = selectedValues.value
    const index = values.findIndex(
      (value) => deepEqual(value, item.value) || deepEqual(value, item.raw)
    )
    setSelected(index < 0 ? [...values, next] : values.filter((_, i) => i !== index))
  } else {
    setSelected(next)
    setMenuOpen(false)
  }
}

function removeSelection(item: SelectItemData): void {
  if (!props.multiple) {
    setSelected(null)
    return
  }
  setSelected(selectedValues.value.filter((value) => !deepEqual(value, item.value)))
}

function onRootModelUpdate(nextValue: string | string[]): void {
  if (props.multiple) {
    const previous = Array.isArray(rootValue.value) ? rootValue.value : []
    const next = Array.isArray(nextValue) ? nextValue : []
    const changedKey = [...new Set([...previous, ...next])].find(
      (key) => previous.includes(key) !== next.includes(key)
    )
    const item = itemData.value.find((entry) => entry.key === changedKey)
    if (item) setItemSelected(item)
    return
  }
  const item = itemData.value.find((entry) => entry.key === nextValue)
  if (item) setItemSelected(item)
}

function clearSelection(): void {
  setSelected(props.multiple ? [] : null)
}

const menuPlacement = computed(() => parseMenuLocation(props.menuProps.location ?? 'bottom'))
const menuOffset = computed(() => parseMenuOffset(props.menuProps.offset ?? 6))
const menuContentAttrs = computed<Record<string, unknown>>(() => {
  const {
    location: _location,
    offset: _offset,
    maxHeight = 310,
    width,
    minWidth,
    maxWidth,
    contentClass,
    class: menuClass,
    style,
    ...rest
  } = props.menuProps
  const dimensions: CSSProperties = {}
  const maxHeightValue = toCssUnit(maxHeight)
  const widthValue = toCssUnit(width)
  const minWidthValue = toCssUnit(minWidth)
  const maxWidthValue = toCssUnit(maxWidth)
  if (maxHeightValue) dimensions.maxHeight = maxHeightValue
  if (widthValue) dimensions.width = widthValue
  if (minWidthValue) dimensions.minWidth = minWidthValue
  if (maxWidthValue) dimensions.maxWidth = maxWidthValue
  return {
    ...rest,
    class: [
      'vt-select-content',
      menuClass,
      contentClass,
      hasChips.value ? 'vt-select-content--chips' : undefined
    ],
    style: [style, dimensions]
  }
})

function resolveIcon(icon: string | undefined): string | undefined {
  if (!icon) return undefined
  if (icon.startsWith('$')) {
    const key = icon.slice(1) as keyof typeof defaultIcons
    return defaultIcons[key] ?? icon
  }
  return icon
}

const chevronIcon = computed(() => resolveIcon(props.menuIcon))
const prependInnerIcon = computed(() => resolveIcon(props.prependInnerIcon))
const appendInnerIcon = computed(() => resolveIcon(props.appendInnerIcon))
const prependIcon = computed(() => resolveIcon(props.prependIcon))
const appendIcon = computed(() => resolveIcon(props.appendIcon))
const hasPrepend = computed(() => Boolean(props.prependIcon || slots.prepend))
const hasAppend = computed(() => Boolean(props.appendIcon || slots.append))

const hasErrorMessagesProp = computed(() => {
  const value = props.errorMessages
  return typeof value === 'string' ? value.length > 0 : Boolean(value?.length)
})
const displayMessages = computed<string[]>(() => {
  if (hasErrorMessagesProp.value) {
    const errors = Array.isArray(props.errorMessages)
      ? props.errorMessages
      : [props.errorMessages as string]
    return errors.concat(internalErrors.value)
  }
  if (!isPristine.value && internalErrors.value.length > 0) return internalErrors.value
  if (props.hint && (props.persistentHint || isFocused.value)) return [props.hint]
  const messages = props.messages ?? []
  return Array.isArray(messages) ? messages : [messages]
})
const showOwnDetails = computed(() => {
  if (!props.hideDetails) return true
  if (props.hideDetails === 'auto') {
    return displayMessages.value.length > 0 || Boolean(slots.details)
  }
  return false
})
const messagesId = computed(() => `${selectId.value}-messages`)

const triggerAttrs = computed<Record<string, unknown>>(() => {
  const result: Record<string, unknown> = { id: selectId.value }
  if (attrs['aria-label'] !== undefined) result['aria-label'] = attrs['aria-label']
  const labelledBy = attrs['aria-labelledby'] ?? field?.labelId.value
  if (labelledBy) result['aria-labelledby'] = labelledBy
  const describedBy: string[] = []
  if (showOwnDetails.value && displayMessages.value.length > 0) describedBy.push(messagesId.value)
  if (field?.describedBy.value) describedBy.push(field.describedBy.value)
  const attrDescribedBy = attrs['aria-describedby']
  if (typeof attrDescribedBy === 'string') describedBy.push(attrDescribedBy)
  const described = [...new Set(describedBy.flatMap((id) => id.split(/\s+/).filter(Boolean)))]
  if (described.length > 0) result['aria-describedby'] = described.join(' ')
  const invalid = props.error ?? field?.invalid.value ?? internalErrors.value.length > 0
  if (invalid) {
    result['aria-invalid'] = 'true'
    result['data-invalid'] = ''
  }
  return result
})

/** VtChip 关闭按钮 props（Vuetify chip 插槽的 props 同名），自定义 chip 直接 v-bind */
function chipProps(item: SelectItemData): Record<string, unknown> {
  return {
    closable: isClosableChips.value,
    'onClick:close': (event: Event) => {
      event.stopPropagation()
      removeSelection(item)
    }
  }
}

/** item 插槽 props：v-bind 到 SelectItem 即保留选中 / 键盘 / 高亮行为 */
function renderItemProps(item: SelectItemData) {
  return {
    value: item.key,
    'text-value': item.title,
    disabled: item.disabled,
    'data-size': props.size,
    class: 'vt-select-item'
  } as const
}

function onTriggerKeydown(event: KeyboardEvent): void {
  // Vuetify：菜单收起时 Enter / Space 打开
  if (event.key !== 'Enter' && event.key !== ' ') return
  if (menuOpen.value) return
  event.preventDefault()
  setMenuOpen(true)
}

const validationMode = computed(() => props.validateOn ?? form?.validateOn.value ?? 'input')
const validateOnInput = computed(() => validationMode.value.split(' ').includes('input'))
const validateOnBlur = computed(() => validationMode.value.split(' ').includes('blur'))

async function validate(silent = false): Promise<string[]> {
  const errors: string[] = []
  for (const rule of props.rules) {
    const result = await rule(selected.value)
    if (result === true) continue
    errors.push(typeof result === 'string' ? result : 'Invalid value')
  }
  internalErrors.value = errors
  if (field?.ruleErrors && !silent) field.ruleErrors.value = errors
  isPristine.value = silent
  return errors
}

async function resetValidation(): Promise<void> {
  internalErrors.value = []
  isPristine.value = true
  if (field?.ruleErrors) field.ruleErrors.value = []
  if (!validationMode.value.split(' ').includes('lazy')) await validate(true)
}

async function reset(): Promise<void> {
  clearSelection()
  await nextTick()
  await resetValidation()
}

const registration: FormRegistration = {
  id: selectId.value,
  validate,
  reset,
  resetValidation
}
onBeforeMount(() => form?.register(registration))
onBeforeUnmount(() => form?.unregister(registration.id))
onMounted(() => {
  if (props.rules.length > 0 && !validationMode.value.split(' ').includes('lazy'))
    void validate(true)
})

watch(selected, (next) => {
  if (validateOnInput.value && next != null) void validate()
})

function handleBlur(event: FocusEvent): void {
  isFocused.value = false
  emit('blur', event)
  if (validateOnBlur.value && props.rules.length > 0) void validate()
}

const formValues = computed(() =>
  selectedValues.value.map((value) => (value == null ? '' : String(value)))
)

defineExpose({ validate, reset, resetValidation })
</script>

<template>
  <SelectRoot
    v-bind="
      Object.fromEntries(
        Object.entries(attrs).filter(([key]) => !key.startsWith('aria-') && key !== 'id')
      )
    "
    :model-value="rootValue"
    :open="menuOpen"
    :multiple="multiple"
    :trigger-id="selectId"
    :data-variant="variant"
    :disabled="isDisabled"
    :required="isRequired"
    class="vt-select"
    :class="{ 'vt-select--selected': hasSelection, 'vt-select--chips': hasChips }"
    :data-size="size"
    :data-density="density"
    :data-single-line="singleLine ? '' : undefined"
    @update:model-value="onRootModelUpdate"
    @update:open="setMenuOpen"
  >
    <div v-if="hasPrepend" class="vt-select__prepend">
      <slot name="prepend" />
      <VtIcon v-if="prependIcon" :icon="prependIcon" size="24" />
    </div>
    <div
      class="vt-select__control"
      :data-clearable="clearable && hasSelection && !isDisabled ? '' : undefined"
    >
      <SelectTrigger
        v-bind="triggerAttrs"
        class="vt-select-trigger"
        :data-size="size"
        @blur="handleBlur"
        @focus="isFocused = true"
        @keydown="onTriggerKeydown"
      >
        <div v-if="showLabel" class="vt-select__label">
          <slot name="label">{{ label }}</slot>
          <span v-if="isRequired" class="vt-select__required" aria-hidden="true">*</span>
        </div>
        <div v-if="prependInnerIcon || $slots['prepend-inner']" class="vt-select__prepend-inner">
          <VtIcon v-if="prependInnerIcon" :icon="prependInnerIcon" size="20" />
          <slot name="prepend-inner" />
        </div>
        <div class="vt-select__selection" :data-chips="hasChips ? '' : undefined">
          <template v-if="hasChips && hasSelection">
            <template v-for="(item, index) in selectedItems" :key="item.key || item.title">
              <slot
                v-if="$slots.chip"
                name="chip"
                :item="item"
                :index="index"
                :props="chipProps(item)"
              />
              <VtChip v-else size="small" v-bind="chipProps(item)">{{ item.title }}</VtChip>
            </template>
          </template>
          <template v-else-if="$slots.selection && hasSelection">
            <template v-for="(item, index) in selectedItems" :key="item.key || item.title">
              <slot name="selection" :item="item" :index="index" />
            </template>
          </template>
          <span v-else class="vt-select-value" :data-placeholder="hasSelection ? undefined : ''">
            {{ hasSelection ? selectionText : showPlaceholder ? placeholderText : '' }}
          </span>
        </div>
        <VtIcon
          v-if="chevronIcon"
          class="vt-select-chevron vt-select__chevron"
          :icon="chevronIcon"
          size="16"
          aria-hidden="true"
        />
        <svg
          v-else
          class="vt-select-chevron"
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
        <div v-if="appendInnerIcon || $slots['append-inner']" class="vt-select__append-inner">
          <slot name="append-inner" />
          <VtIcon v-if="appendInnerIcon" :icon="appendInnerIcon" size="20" />
        </div>
      </SelectTrigger>
      <button
        v-if="clearable && hasSelection && !isDisabled"
        type="button"
        class="vt-select__clear"
        aria-label="清除选择"
        @pointerdown.prevent
        @click.stop="clearSelection"
      >
        <slot name="clear" :props="{ clear: clearSelection }">
          <span aria-hidden="true">×</span>
        </slot>
      </button>
    </div>

    <div v-if="hasAppend" class="vt-select__append">
      <VtIcon v-if="appendIcon" :icon="appendIcon" size="24" />
      <slot name="append" />
    </div>

    <SelectContent v-bind="menuContentAttrs" :placement="menuPlacement" :offset="menuOffset">
      <slot
        v-if="$slots.menu"
        name="menu"
        :items="itemData"
        :selected="selected"
        :select="setItemSelected"
        :close="() => setMenuOpen(false)"
      />
      <template v-else>
        <slot name="prepend-item" />
        <template v-if="$slots.item">
          <slot
            v-for="(item, index) in menuItems"
            :key="item.key"
            name="item"
            :item="item"
            :index="index"
            :props="renderItemProps(item)"
          />
        </template>
        <template v-else>
          <SelectItem v-for="item in menuItems" :key="item.key" v-bind="renderItemProps(item)">
            <span>{{ item.title }}</span>
            <span class="vt-select-item-indicator" aria-hidden="true">
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M3 8.5l3.2 3.2L13 5" />
              </svg>
            </span>
          </SelectItem>
        </template>
        <slot name="append-item" />
        <div v-if="menuItems.length === 0" class="vt-select__no-data">
          <slot name="no-data">{{ config.locale.noDataText }}</slot>
        </div>
      </template>
    </SelectContent>

    <div v-if="showOwnDetails" class="vt-select__details">
      <div
        v-if="displayMessages.length > 0"
        :id="messagesId"
        class="vt-select__messages"
        :data-invalid="
          hasErrorMessagesProp || (!isPristine && internalErrors.length > 0) ? '' : undefined
        "
        role="alert"
        aria-live="polite"
      >
        <div v-for="(message, index) in displayMessages" :key="index">{{ message }}</div>
      </div>
      <slot name="details" />
    </div>

    <template v-if="name">
      <input
        v-for="(value, index) in formValues"
        :key="index"
        type="hidden"
        :name="name"
        :value="value"
      />
    </template>
  </SelectRoot>
</template>
