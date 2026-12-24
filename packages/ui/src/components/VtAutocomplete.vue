<script setup lang="ts">
/**
 * VtAutocomplete —— Vuetify 3.6 VAutocomplete 子集（票据 38）。
 *
 * 基于票据 37 的 VtSelect 字段外壳：触发器换成可输入的 <input>，保留 SelectRoot / SelectContent /
 * SelectItem 的无头状态、键盘与 ARIA 契约。行为对齐 Vuetify VAutocomplete：
 *   - 聚焦时展示全集（Vuetify 的 isPristine 语义），输入后按 title 过滤
 *   - 过滤保持 items 原始顺序（Vuetify filterItems 不按匹配位置排序）
 *   - 单选选中后回填标题；多选保留搜索词（Vuetify clearOnSelect 默认 false）
 *   - free-solo：回车提交自由文本（Vuetify VCombobox 的子集）
 */
import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useAttrs,
  useSlots,
  watch,
  type CSSProperties
} from 'vue'
import {
  SelectContent,
  SelectItem,
  SelectRoot,
  useConfig,
  useControllableState,
  useFormField,
  useVtId,
  type SelectContext
} from '@vuetique/core'
import VtChip from './VtChip.vue'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import { useForm, type FormRegistration, type FormRule } from './formContext'
import type { AutocompleteItemData, CustomFilter } from './types'
import { getProperty } from '../utils/item'
import { parseMenuLocation, parseMenuOffset, toCssUnit } from '../utils/menu'

defineOptions({ name: 'VtAutocomplete', inheritAttrs: false })

type ItemField = string | string[] | ((item: unknown) => unknown)
type MenuProps = Record<string, unknown> & {
  location?: string
  offset?: number | string | [number | string, number | string]
  maxHeight?: number | string
  width?: number | string
  minWidth?: number | string
  maxWidth?: number | string
  class?: string | string[]
  contentClass?: string
  style?: CSSProperties
}

const props = withDefaults(
  defineProps<{
    /** 选中值（v-model）。单选为原始值，多选为原始值数组 */
    modelValue?: unknown
    /** 非受控模式的初始选中值 */
    defaultValue?: unknown
    /** 搜索词（v-model:search），受控时由外部决定 */
    search?: string
    /** 下拉展开状态（v-model:open） */
    open?: boolean
    /** 非受控模式的初始展开状态 */
    defaultOpen?: boolean
    /** 选项数组 */
    items?: unknown[]
    /** 选项标题字段（支持 'a.b' 路径或函数） */
    itemTitle?: ItemField
    /** 选项值字段 */
    itemValue?: ItemField
    /** 多选 */
    multiple?: boolean
    /** 以 chip 展示已选项 */
    chips?: boolean
    /** chip 可关闭（Vuetify closable-chips） */
    closableChips?: boolean
    /** 显示清除按钮 */
    clearable?: boolean
    /** 未传 placeholder 时的占位文案 */
    placeholder?: string
    /** 允许提交自由文本（Vuetify VCombobox 的子集） */
    freeSolo?: boolean
    /** 关闭过滤，始终展示全部选项 */
    noFilter?: boolean
    /** 自定义过滤：返回 true 表示命中 */
    customFilter?: CustomFilter
    /** 无匹配项时的文案，默认取 locale.noDataText */
    noDataText?: string
    /** 下拉浮层参数（location / offset / maxHeight / width ...） */
    menuProps?: MenuProps
    disabled?: boolean
    readonly?: boolean
    /** 表单字段名，提交时随原生表单一起提交 */
    name?: string
    required?: boolean
    size?: 'sm' | 'md' | 'lg'
    rules?: FormRule[]
    validateOn?: string
    error?: boolean
    /** 前置 / 后置图标（显示在控件外侧，与同名插槽并存） */
    prependIcon?: string
    appendIcon?: string
    /** 辅助说明：聚焦（或 persistent-hint）时显示在字段下方 */
    hint?: string
    persistentHint?: boolean
    messages?: string | string[]
    errorMessages?: string | string[]
    hideDetails?: boolean | 'auto'
    /** 已选项不再出现在菜单里（Vuetify hide-selected） */
    hideSelected?: boolean
    /** 没有匹配项时隐藏无数据文案（Vuetify hide-no-data） */
    hideNoData?: boolean
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
    search: undefined,
    open: undefined,
    defaultOpen: false,
    items: () => [],
    itemTitle: 'title',
    itemValue: 'value',
    multiple: false,
    chips: false,
    closableChips: false,
    clearable: false,
    placeholder: undefined,
    freeSolo: false,
    noFilter: false,
    customFilter: undefined,
    noDataText: undefined,
    menuProps: () => ({}),
    disabled: undefined,
    readonly: false,
    required: undefined,
    size: 'md',
    rules: () => [],
    validateOn: undefined,
    error: undefined,
    prependIcon: undefined,
    appendIcon: undefined,
    hint: undefined,
    persistentHint: false,
    messages: () => [],
    errorMessages: () => [],
    hideDetails: undefined,
    hideSelected: false,
    hideNoData: false
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  'update:search': [value: string]
  'update:open': [open: boolean]
  blur: [event: FocusEvent]
}>()

const attrs = useAttrs()
const slots = useSlots()
const field = useFormField()
const form = useForm()
const config = useConfig()
const fallbackId = useVtId('vt-autocomplete')
const internalErrors = ref<string[]>([])
/** 校验态：是否「未交互过」（与搜索过滤的 pristine 无关，分开维护） */
const isPristine = ref(true)
/** 搜索态：true = 不按搜索词过滤（Vuetify isPristine），聚焦后展示全集 */
const isSearchPristine = ref(true)
const isFocused = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)

const [selected, setSelected] = useControllableState<unknown>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue ?? (props.multiple ? [] : null),
  onChange: (value) => emit('update:modelValue', value)
})
const [search, setSearch] = useControllableState<string>({
  prop: () => props.search,
  defaultProp: '',
  onChange: (value) => emit('update:search', value)
})
const [menuOpen, setMenuOpen] = useControllableState<boolean>({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:open', value)
})

/* ---------- 无头内核上下文（SelectRoot 通过 ref 暴露） ---------- */

const selectContext = shallowRef<SelectContext | null>(null)

function captureSelectContext(el: unknown): void {
  const instance = el as { context?: SelectContext } | null
  selectContext.value = instance?.context ?? null
}

// 输入框要作为浮层定位参照 + 点外关闭的豁免区
watch(
  [selectContext, inputEl],
  ([context, element]) => {
    context?.setTriggerEl(element)
  },
  { immediate: true, flush: 'post' }
)
onBeforeUnmount(() => selectContext.value?.setTriggerEl(null))

// 把上下文与搜索词暴露给外壳级组件（如 VtCombobox）：
// 它们需要复用内核的高亮复位能力，并在分段提交时改写搜索词
defineExpose({ context: selectContext, search, setSearch })

const contentId = computed(() => selectContext.value?.contentId)
const activeDescendant = computed(() => {
  const context = selectContext.value
  if (!context || !context.isOpen.value) return undefined
  return context.highlightedId.value ?? undefined
})

const fieldId = computed(() =>
  typeof attrs.id === 'string' ? attrs.id : (field?.id.value ?? fallbackId)
)
const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)
const placeholderText = computed(() => props.placeholder ?? config.value.locale.selectPlaceholder)
const noDataTextValue = computed(() => props.noDataText ?? config.value.locale.noDataText)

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

const itemData = computed<AutocompleteItemData[]>(() =>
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

/** 过滤：默认按标题做大小写不敏感的子串匹配，命中项保持 items 原始顺序（与 Vuetify 一致） */
const filteredItems = computed<AutocompleteItemData[]>(() => {
  const query = isSearchPristine.value ? '' : search.value
  const pool =
    props.hideSelected && props.multiple
      ? itemData.value.filter(
          (entry) => !selectedValues.value.some((value) => deepEqual(value, entry.value))
        )
      : itemData.value
  if (!query || props.noFilter) return pool
  if (props.customFilter) {
    return pool.filter((item) => Boolean(props.customFilter?.(item.title, query, item)))
  }
  const lower = query.toLocaleLowerCase()
  return pool.filter((item) => item.title.toLocaleLowerCase().includes(lower))
})

const selectedValues = computed<unknown[]>(() => {
  if (props.multiple) return Array.isArray(selected.value) ? selected.value : []
  if (selected.value == null) return []
  if (selected.value === '' && !findItem('')) return []
  return [Array.isArray(selected.value) ? selected.value[0] : selected.value]
})

function findItem(value: unknown): AutocompleteItemData | undefined {
  return itemData.value.find((entry) => deepEqual(entry.value, value))
}

const selectedItems = computed(() =>
  selectedValues.value.map((value) => {
    const entry = findItem(value)
    return (
      entry ?? {
        key: '',
        item: value,
        raw: value,
        title: String(value ?? ''),
        value,
        disabled: false
      }
    )
  })
)
const hasSelection = computed(() => selectedValues.value.length > 0)
const selectedTitle = computed(() => selectedItems.value.at(-1)?.title ?? '')
const selectionText = computed(() => selectedItems.value.map((item) => item.title).join(', '))
/** 输入框显示值：聚焦时显示搜索词，未聚焦时单选回显已选标题（Vuetify 用独立 selection 槽实现，这里合并到输入框） */
const displayValue = computed(() => {
  if (isFocused.value) return search.value
  if (!props.multiple && !props.chips && hasSelection.value) return selectedTitle.value
  return search.value
})

const rootValue = computed<string | string[]>(() => {
  const tokenFor = (value: unknown, index: number) => findItem(value)?.key ?? `vt-value-${index}`
  if (props.multiple) return selectedValues.value.map(tokenFor)
  return selectedValues.value.length > 0 ? tokenFor(selectedValues.value[0], 0) : ''
})

function select(item: AutocompleteItemData, add = true): void {
  if (item.disabled) return
  if (props.multiple) {
    const values = selectedValues.value
    const index = values.findIndex((value) => deepEqual(value, item.value))
    if (index >= 0 && add) {
      setSelected(values.filter((_, i) => i !== index))
    } else if (index < 0 && add) {
      setSelected([...values, item.value])
    }
    // 多选保留搜索词：Vuetify VAutocomplete 的 clearOnSelect 默认为 false
    return
  }
  setSelected(add ? item.value : null)
  setSearch(props.chips ? '' : item.title)
  isSearchPristine.value = true
  void nextTick(() => setMenuOpen(false))
}

/** free-solo：回车提交自由文本（Vuetify VCombobox 的子集） */
function commitFreeSolo(text: string): void {
  const value = text.trim()
  if (!value) return
  if (props.multiple) {
    setSelected([...selectedValues.value, value])
    setSearch('')
  } else {
    setSelected(value)
    setSearch(value)
    void nextTick(() => setMenuOpen(false))
  }
  isSearchPristine.value = true
}

function onRootModelUpdate(nextValue: string | string[]): void {
  if (props.multiple) {
    const previous = Array.isArray(rootValue.value) ? rootValue.value : []
    const next = Array.isArray(nextValue) ? nextValue : []
    const changedKey = [...new Set([...previous, ...next])].find(
      (key) => previous.includes(key) !== next.includes(key)
    )
    const item = itemData.value.find((entry) => entry.key === changedKey)
    if (item) select(item)
    return
  }
  const item = itemData.value.find((entry) => entry.key === nextValue)
  if (item) select(item)
}

function clearSelection(): void {
  setSelected(props.multiple ? [] : null)
  setSearch('')
  isSearchPristine.value = true
}

function removeSelection(item: AutocompleteItemData): void {
  if (!props.multiple) {
    setSelected(null)
    return
  }
  setSelected(selectedValues.value.filter((value) => !deepEqual(value, item.value)))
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
    class: ['vt-autocomplete-content', menuClass, contentClass],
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

const prependIconValue = computed(() => resolveIcon(props.prependIcon))
const appendIconValue = computed(() => resolveIcon(props.appendIcon))
const hasPrepend = computed(() => Boolean(props.prependIcon || slots.prepend))
const hasAppend = computed(() => Boolean(props.appendIcon || slots.append))
const messagesId = computed(() => `${fieldId.value}-messages`)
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
const hasOwnDetailsRequest = computed(
  () =>
    Boolean(props.hint) ||
    (Array.isArray(props.messages) ? props.messages.length > 0 : Boolean(props.messages)) ||
    hasErrorMessagesProp.value ||
    Boolean(slots.details)
)
/** 字段内自带 details 时不再重复渲染外部错误文案 */
const showOwnDetails = computed(() => {
  if (field && !hasOwnDetailsRequest.value) return false
  if (!props.hideDetails) return true
  if (props.hideDetails === 'auto') {
    return Boolean(displayMessages.value.length > 0 || slots.details)
  }
  return false
})

const inputAttrs = computed<Record<string, unknown>>(() => {
  const result: Record<string, unknown> = { id: fieldId.value }
  if (attrs['aria-label'] !== undefined) result['aria-label'] = attrs['aria-label']
  const labelledBy = attrs['aria-labelledby'] ?? field?.labelId.value
  if (labelledBy) result['aria-labelledby'] = labelledBy
  const describedBy = [
    attrs['aria-describedby'],
    field?.describedBy.value,
    showOwnDetails.value ? messagesId.value : undefined
  ]
    .filter((value): value is string => typeof value === 'string' && value.length > 0)
    .join(' ')
  if (describedBy) result['aria-describedby'] = [...new Set(describedBy.split(/\s+/))].join(' ')
  if (menuOpen.value && contentId.value) result['aria-controls'] = contentId.value
  if (activeDescendant.value) result['aria-activedescendant'] = activeDescendant.value
  const invalid = props.error ?? field?.invalid.value ?? internalErrors.value.length > 0
  if (invalid) {
    result['aria-invalid'] = 'true'
    result['data-invalid'] = ''
  }
  return result
})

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
  id: fieldId.value,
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

// 单选 + 未聚焦 + 非受控搜索：外部改值 / 清空时同步输入框里的搜索词，
// 避免 displayValue 回退到陈旧的内部 search（例如父组件把 modelValue 从 'apple' 清空后输入框仍显示 'Apple'）。
// 受控（父组件传了 search prop）时由外部决定搜索词，这里不介入。
watch(selected, (next) => {
  if (props.multiple || isFocused.value || props.search !== undefined) return
  if (next == null || next === '') {
    setSearch('')
    return
  }
  setSearch(findItem(next)?.title ?? String(next))
})

// 外部写入的搜索词参与过滤（受控搜索词由外部决定）
watch(
  () => props.search,
  (value) => {
    if (value !== undefined) isSearchPristine.value = false
  }
)

function onInput(event: Event): void {
  if (isDisabled.value || props.readonly) return
  setSearch((event.target as HTMLInputElement).value)
  isSearchPristine.value = false
  setMenuOpen(true)
}

/** 聚焦：展示全集，并把当前标题填进输入框（Vuetify：search = 当前选中项标题） */
function syncFocus(): void {
  if (isDisabled.value) return
  isFocused.value = true
  if (props.search === undefined) {
    isSearchPristine.value = true
    setSearch(props.multiple || props.chips ? '' : selectedTitle.value)
  } else {
    // 搜索词受控：由外部决定，聚焦时既不清空也不重置过滤态
    isSearchPristine.value = false
  }
  setMenuOpen(true)
  // 选中标题后直接输入会追加到标题后面，选中整段文本让输入直接替换
  void nextTick(() => inputEl.value?.select?.())
}

function onClick(): void {
  if (isDisabled.value) return
  if (!isFocused.value) syncFocus()
  else if (!menuOpen.value) setMenuOpen(true)
}

function onFocus(): void {
  syncFocus()
}

function onBlur(event: FocusEvent): void {
  isFocused.value = false
  emit('blur', event)
  setMenuOpen(false)
  if (props.multiple) {
    // Vuetify：搜索词与已选标题都不匹配时清空
    if (!selectedItems.value.some((item) => item.title === search.value)) setSearch('')
  } else {
    setSearch(hasSelection.value ? selectedTitle.value : '')
  }
  if (validateOnBlur.value && props.rules.length > 0) void validate()
}

function onKeydown(event: KeyboardEvent): void {
  if (isDisabled.value || props.readonly) return
  const context = selectContext.value
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      context?.navigate('next')
      break
    case 'ArrowUp':
      event.preventDefault()
      context?.navigate('prev')
      break
    case 'Home':
      if (menuOpen.value) {
        event.preventDefault()
        context?.navigate('first')
      }
      break
    case 'End':
      if (menuOpen.value) {
        event.preventDefault()
        context?.navigate('last')
      }
      break
    case 'Enter': {
      event.preventDefault()
      if (!menuOpen.value) {
        setMenuOpen(true)
        return
      }
      if (context?.highlightedId.value) {
        context.selectHighlighted()
        return
      }
      if (props.freeSolo && search.value.trim()) commitFreeSolo(search.value)
      break
    }
    case 'Escape':
      setMenuOpen(false)
      break
    case 'Tab':
      setMenuOpen(false)
      break
  }
}

const formValues = computed(() =>
  selectedValues.value.map((value) => (value == null ? '' : String(value)))
)
</script>

<template>
  <SelectRoot
    :ref="captureSelectContext"
    v-bind="
      Object.fromEntries(
        Object.entries(attrs).filter(([key]) => !key.startsWith('aria-') && key !== 'id')
      )
    "
    :model-value="rootValue"
    :open="menuOpen"
    :multiple="multiple"
    :trigger-id="fieldId"
    :disabled="isDisabled"
    :required="isRequired"
    class="vt-autocomplete"
    :data-size="size"
    @update:model-value="onRootModelUpdate"
    @update:open="setMenuOpen"
  >
    <div v-if="hasPrepend" class="vt-autocomplete__prepend">
      <slot name="prepend" />
      <VtIcon v-if="prependIconValue" :icon="prependIconValue" size="24" />
    </div>
    <div
      class="vt-autocomplete__control"
      :data-size="size"
      :data-clearable="clearable && hasSelection && !isDisabled ? '' : undefined"
    >
      <span v-if="multiple && !chips && hasSelection" class="vt-autocomplete__selection-text">
        {{ selectionText }}
      </span>
      <span v-if="chips && hasSelection" class="vt-autocomplete__selection">
        <VtChip
          v-for="item in selectedItems"
          :key="item.key || item.title"
          size="small"
          :closable="closableChips"
          @click:close="removeSelection(item)"
        >
          {{ item.title }}
        </VtChip>
      </span>
      <input
        ref="inputEl"
        v-bind="inputAttrs"
        type="text"
        role="combobox"
        class="vt-autocomplete-input"
        :data-size="size"
        :value="displayValue"
        :placeholder="hasSelection ? undefined : placeholderText"
        :disabled="isDisabled || undefined"
        :readonly="readonly || undefined"
        autocomplete="off"
        aria-haspopup="listbox"
        aria-autocomplete="list"
        :aria-expanded="menuOpen"
        @input="onInput"
        @click="onClick"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeydown"
      />
      <button
        v-if="clearable && hasSelection && !isDisabled"
        type="button"
        class="vt-autocomplete__clear"
        aria-label="清除选择"
        @pointerdown.prevent
        @click.stop="clearSelection"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>

    <SelectContent v-bind="menuContentAttrs" :placement="menuPlacement" :offset="menuOffset">
      <slot
        v-if="slots.menu"
        name="menu"
        :items="filteredItems"
        :search="search"
        :selected="selected"
        :select="select"
        :close="() => setMenuOpen(false)"
      />
      <template v-else>
        <SelectItem
          v-for="item in filteredItems"
          :key="item.key"
          :value="item.key"
          :text-value="item.title"
          :disabled="item.disabled"
          :data-size="size"
          class="vt-autocomplete-item"
        >
          <span>{{ item.title }}</span>
        </SelectItem>
        <p
          v-if="filteredItems.length === 0 && !hideNoData"
          class="vt-autocomplete__no-data"
          role="status"
        >
          {{ noDataTextValue }}
        </p>
      </template>
    </SelectContent>
    <div v-if="showOwnDetails" class="vt-autocomplete__details">
      <div
        v-if="displayMessages.length > 0"
        :id="messagesId"
        class="vt-autocomplete__messages"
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

    <div v-if="hasAppend" class="vt-autocomplete__append">
      <VtIcon v-if="appendIconValue" :icon="appendIconValue" size="24" />
      <slot name="append" />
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
