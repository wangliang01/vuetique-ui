<script setup lang="ts">
/**
 * VtCombobox —— 可输入并创建选项的下拉（票据 39）
 *
 * 复用 VtAutocomplete 的「输入式字段外壳」（输入触发器 + 过滤 + 内核键盘 / ARIA 契约），
 * 叠加 Vuetify VCombobox 的「创建新值」语义：
 *   - free-solo 常开：没有命中项时回车用输入文本创建新值（title = value = 文本）
 *   - 已有项复用：文本命中已有选项时复用它的 value，不重复创建同名值
 *   - 多选选中后清空输入（Vuetify VCombobox 的 clearOnSelect 默认 true）
 *   - delimiters：分隔符之前的片段立即提交成新值，最后一段保留在输入框里继续输入
 *
 * 搜索词由 VtAutocomplete 持有：父组件传 search 时它受控（聚焦 / 选中 / 失焦都不会被改写），
 * 不传时由 VtAutocomplete 自行维护，本组件只在分段提交时改写它。
 *
 * 与 Vuetify VCombobox 的已知差异（文档同步说明）：
 *   - 单选模式输入不会实时写回 model，model 只在「选中 / 创建」时变化
 *   - Enter 命中已有选项时优先选中已有项（Vuetify 会按文本新建），避免产生重复值
 *   - delimiters 只提交分隔符之前的片段，最后一段保留在输入框（Vuetify 一次提交全部片段）
 *
 * 除下面显式声明的属性外，其余属性（menu-props / rules / …）原样透传给 VtAutocomplete。
 */
import { computed, ref, watch } from 'vue'
import { useControllableState, type SelectContext } from '@vuetique/core'
import VtAutocomplete from './VtAutocomplete.vue'
import { getProperty } from '../utils/item'

type ItemField = string | string[] | ((item: unknown) => unknown)

interface AutocompleteApi {
  context?: SelectContext | null
  search?: string
  setSearch?: (value: string) => void
}

defineOptions({ name: 'VtCombobox', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: unknown
    defaultValue?: unknown
    search?: string
    items?: unknown[]
    itemTitle?: ItemField
    itemValue?: ItemField
    multiple?: boolean
    chips?: boolean
    closableChips?: boolean
    clearable?: boolean
    delimiters?: string[]
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
    search: undefined,
    items: () => [],
    itemTitle: 'title',
    itemValue: 'value',
    multiple: false,
    chips: false,
    closableChips: undefined,
    clearable: false,
    delimiters: () => []
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  'update:search': [value: string]
  'update:open': [open: boolean]
  blur: [event: FocusEvent]
}>()

const [selected, setSelected] = useControllableState<unknown>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue ?? (props.multiple ? [] : null),
  onChange: (value) => emit('update:modelValue', value)
})

/** VtAutocomplete 实例：取内核上下文复位高亮，取搜索词做分段提交 */
const autocompleteRef = ref<AutocompleteApi | null>(null)

function captureAutocomplete(el: unknown): void {
  autocompleteRef.value = (el as AutocompleteApi | null) ?? null
}
/** 菜单是否展开：失焦提交时用来区分「点走」与「点选项」 */
const menuOpen = ref(false)
/** 分隔符提交后，最后一段仍在输入框里等待提交 */
let hasPendingTail = false
/** 受控模式下父组件回传前，用本地镜像兜底，避免连续提交丢值 */
let optimisticValues: unknown[] | null = null

watch(
  () => props.modelValue,
  () => {
    optimisticValues = null
  }
)

const selectedValues = computed<unknown[]>(() => {
  if (props.multiple) return Array.isArray(selected.value) ? selected.value : []
  if (selected.value == null) return []
  return [selected.value]
})

/** 当前已选值：优先用本地镜像（父组件尚未回传时） */
const currentValues = computed<unknown[]>(() => optimisticValues ?? selectedValues.value)

/** 有效分隔符：忽略空串（空串会让正则把每个字符都拆开） */
const activeDelimiters = computed(() =>
  props.delimiters.filter(
    (delimiter): delimiter is string => typeof delimiter === 'string' && delimiter.length > 0
  )
)

function sameValue(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true
  if (typeof left !== 'object' || left === null || typeof right !== 'object' || right === null) {
    return false
  }
  const leftRecord = left as Record<string, unknown>
  const rightRecord = right as Record<string, unknown>
  const leftKeys = Object.keys(leftRecord)
  if (leftKeys.length !== Object.keys(rightRecord).length) return false
  return leftKeys.every((key) => Object.is(leftRecord[key], rightRecord[key]))
}

/** 去重：同一段文本不会被创建两次（Vuetify VCombobox 选中已存在值时也不重复添加） */
function dedupe(values: unknown[]): unknown[] {
  const result: unknown[] = []
  for (const value of values) {
    if (!result.some((existing) => sameValue(existing, value))) result.push(value)
  }
  return result
}

function itemTitleOf(item: unknown): string {
  return String(getProperty(item, props.itemTitle) ?? item ?? '')
}

function itemValueOf(item: unknown): unknown {
  const raw = getProperty(item, props.itemValue)
  return raw === undefined ? (getProperty(item, props.itemTitle) ?? item) : raw
}

/** 文本 → 选项值：命中已有项则复用它的 value，否则用文本本身 */
function resolveValue(text: string): unknown {
  const lower = text.toLocaleLowerCase()
  for (const item of props.items) {
    if (itemTitleOf(item).toLocaleLowerCase() === lower) return itemValueOf(item)
  }
  for (const item of props.items) {
    const value = itemValueOf(item)
    if (typeof value === 'string' && value.toLocaleLowerCase() === lower) return value
  }
  return text
}

/** 归一化模型值：新创建的值若与已有项重名，复用已有项的值 */
function normalizeValue(value: unknown): unknown {
  if (props.items.length === 0 || typeof value !== 'string') return value
  const known = props.items.some((item) => sameValue(itemValueOf(item), value))
  if (known) return value
  return resolveValue(value)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * 分隔符：把输入按分隔符拆段。
 * 返回 null 表示没有分隔符；否则返回「立即提交的片段」与「保留在输入框里的最后一段」。
 */
function splitByDelimiters(value: string): { committed: unknown[]; tail: string } | null {
  if (!props.multiple || activeDelimiters.value.length === 0) return null
  const pattern = new RegExp(`(?:${activeDelimiters.value.map(escapeRegExp).join('|')})+`)
  const parts = value.split(pattern)
  if (parts.length <= 1) return null
  const segments = parts.map((part) => part.trim())
  const tail = segments[segments.length - 1] ?? ''
  const committed = segments
    .slice(0, -1)
    .filter(Boolean)
    .map((segment) => resolveValue(segment))
  return { committed, tail }
}

function appendValues(values: unknown[]): void {
  if (values.length === 0) return
  const next = dedupe([...currentValues.value, ...values])
  optimisticValues = next
  setSelected(next)
}

/** 复位内核高亮：分段提交后高亮仍停在旧选项上，回车会误选它 */
function resetHighlight(): void {
  autocompleteRef.value?.context?.setHighlighted(null)
}

/** 改写搜索词：非受控时直接写；受控时（父组件传了 search）由 emit 通知父组件，避免 writeSearch 被 useControllableState 的受控分支静默吞掉 */
function writeSearch(value: string): void {
  if (props.search === undefined) {
    autocompleteRef.value?.setSearch?.(value)
  } else {
    emit('update:search', value)
  }
}

function readSearch(): string {
  return autocompleteRef.value?.search ?? ''
}

function onSearchUpdate(next: string): void {
  const split = splitByDelimiters(next)
  if (!split) {
    emit('update:search', next)
    return
  }
  if (split.committed.length > 0) {
    appendValues(split.committed)
    hasPendingTail = true
  }
  resetHighlight()
  // 写回最后一段：写回会再次触发 update:search，由上面的分支透传给父组件
  writeSearch(split.tail)
}

function onModelUpdate(value: unknown): void {
  const previousCount = currentValues.value.length
  const next =
    props.multiple && Array.isArray(value)
      ? dedupe(value.map((entry) => normalizeValue(entry)))
      : normalizeValue(value)
  optimisticValues = props.multiple && Array.isArray(next) ? next : null
  setSelected(next)
  hasPendingTail = false
  // 多选：Vuetify VCombobox 的 clearOnSelect 默认为 true，选中后清空输入；关闭 chip 只是移除，不清空
  const nextCount = props.multiple && Array.isArray(next) ? next.length : previousCount
  if (props.multiple && nextCount > previousCount) writeSearch('')
}

function onOpenUpdate(open: boolean): void {
  menuOpen.value = open
  emit('update:open', open)
}

function onBlur(event: FocusEvent): void {
  // Vuetify VCombobox：失焦时把还没提交的片段提交成新值（点选项时不提交）
  if (props.multiple && hasPendingTail && !menuOpen.value) {
    const text = readSearch().trim()
    if (text) {
      const value = resolveValue(text)
      if (!currentValues.value.some((entry) => sameValue(entry, value))) {
        appendValues([value])
      }
    }
  }
  hasPendingTail = false
  emit('blur', event)
}
</script>

<template>
  <VtAutocomplete
    :ref="captureAutocomplete"
    v-bind="$attrs"
    class="vt-combobox"
    :model-value="selected"
    :search="search"
    :items="items"
    :item-title="itemTitle"
    :item-value="itemValue"
    :multiple="multiple"
    :chips="chips"
    :closable-chips="closableChips ?? chips"
    :clearable="clearable"
    free-solo
    @update:model-value="onModelUpdate"
    @update:search="onSearchUpdate"
    @update:open="onOpenUpdate"
    @blur="onBlur"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </VtAutocomplete>
</template>
