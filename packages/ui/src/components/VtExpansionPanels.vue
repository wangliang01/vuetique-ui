<script setup lang="ts">
/**
 * VtExpansionPanels —— 可展开面板组（对齐 Vuetify 3.6.13 VExpansionPanels 常用子集 + Vuetique 默认主题 外观）。
 *
 * 覆盖模板用法：v-model、multiple、variant（default / accordion / popout / inset / flat）、
 * mandatory、disabled、readonly、max、focusable、elevation；accordion 变体强制单选互斥
 * 决定。selection 受控（传了 modelValue）时只发事件，非受控时维护内部状态。
 * elevation 会下发未显式声明 elevation 的子面板。
 */
import { computed, onMounted, provide, ref, shallowRef, watch } from 'vue'
import {
  expansionPanelsKey,
  type ExpansionPanelRegistration,
  type ExpansionPanelsVariant,
  type ExpansionPanelsMandatory
} from './expansionPanelContext'

defineOptions({ name: 'VtExpansionPanels', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** v-model：accordion / 单选时为标量，multiple 时为数组 */
    modelValue?: unknown
    /** 视觉变体；accordion 强制单选互斥 */
    variant?: ExpansionPanelsVariant
    /** 多选模式（accordion 下忽略） */
    multiple?: boolean
    /** true 禁止收起最后一项；'force' 在非受控空选中时自动展开第一项可用面板 */
    mandatory?: ExpansionPanelsMandatory
    /** 整组禁用 */
    disabled?: boolean
    /** 整组只读：标题仍可聚焦但不能切换 */
    readonly?: boolean
    /** 子面板默认 elevation（未传时使用皮肤默认阴影） */
    elevation?: number | string
    /** 多选模式下最多展开数量 */
    max?: number
    /** 标题按钮支持方向键在面板间移动焦点 */
    focusable?: boolean
  }>(),
  {
    modelValue: undefined,
    variant: 'default',
    multiple: false,
    mandatory: false,
    disabled: false,
    readonly: false,
    elevation: undefined,
    max: undefined,
    focusable: true
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

interface GroupItem extends ExpansionPanelRegistration {
  /** 登记顺序，value 未传时作为面板值（与 Vuetify useIndexAsValue 一致） */
  index: number
}

const rootEl = ref<HTMLElement | null>(null)
const items = shallowRef<GroupItem[]>([])
const selectedIds = ref<string[]>([])
let nextIndex = 0

/** accordion 变体强制单选，multiple 被忽略 */
const effectiveMultiple = computed(() => props.multiple && props.variant !== 'accordion')
const effectiveMandatory = computed(() => props.mandatory === true || props.mandatory === 'force')

function effectiveValue(item: Pick<GroupItem, 'index' | 'value'>): unknown {
  const raw = item.value()
  return raw !== undefined ? raw : item.index
}

function valuesOf(ids: string[]): unknown[] {
  const values: unknown[] = []
  for (const item of items.value) {
    if (ids.includes(item.id)) values.push(effectiveValue(item))
  }
  return values
}

function emitSelection(ids: string[]): void {
  const values = valuesOf(ids)
  emit('update:modelValue', effectiveMultiple.value ? values : values[0])
}

function modelValues(): unknown[] {
  if (props.modelValue === undefined) return []
  return Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue]
}

/** 受控：把 modelValue 映射回内部面板 id；未匹配的值忽略 */
function syncFromModel(): void {
  if (props.modelValue === undefined) return
  const wanted = modelValues()
  const ids: string[] = []
  for (const item of items.value) {
    if (wanted.some((value) => Object.is(value, effectiveValue(item)))) ids.push(item.id)
  }
  selectedIds.value = effectiveMultiple.value ? ids : ids.slice(0, 1)
}

watch(
  [() => props.modelValue, effectiveMultiple],
  () => {
    if (props.modelValue !== undefined) {
      syncFromModel()
    } else if (!effectiveMultiple.value && selectedIds.value.length > 1) {
      selectedIds.value = selectedIds.value.slice(0, 1)
    }
  },
  { deep: true }
)

watch(
  () => props.mandatory,
  (value) => {
    if (value !== 'force' || props.modelValue !== undefined || selectedIds.value.length > 0) return
    const first = items.value.find((item) => !item.disabled.value && !props.disabled)
    if (first) {
      selectedIds.value = [first.id]
      emitSelection([first.id])
    }
  }
)

/** in 占位：非受控时把面板加入初始展开集合 */
function addInitial(id: string): void {
  const current = selectedIds.value
  if (effectiveMultiple.value) {
    if (current.includes(id)) return
    if (props.max != null && current.length >= props.max) return
    selectedIds.value = [...current, id]
  } else {
    selectedIds.value = [id]
  }
}

function registerPanel(item: ExpansionPanelRegistration, initialOpen: boolean): void {
  const record: GroupItem = { ...item, index: nextIndex++ }
  items.value = [...items.value, record]
  if (props.modelValue !== undefined) {
    syncFromModel()
    return
  }
  if (initialOpen && !record.disabled.value && !props.disabled) addInitial(record.id)
}

function unregisterPanel(id: string): void {
  items.value = items.value.filter((item) => item.id !== id)
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter((selectedId) => selectedId !== id)
  }
}

function isPanelSelected(id: string): boolean {
  return selectedIds.value.includes(id)
}

function togglePanel(id: string): void {
  if (props.disabled || props.readonly) return
  const item = items.value.find((entry) => entry.id === id)
  if (!item || item.disabled.value) return

  const current = selectedIds.value
  const selected = current.includes(id)
  let next: string[]

  if (effectiveMultiple.value) {
    if (selected) {
      if (effectiveMandatory.value && current.length <= 1) return
      next = current.filter((selectedId) => selectedId !== id)
    } else {
      if (props.max != null && current.length >= props.max) return
      next = [...current, id]
    }
  } else if (selected) {
    if (effectiveMandatory.value) return
    next = []
  } else {
    next = [id]
  }

  if (props.modelValue !== undefined) {
    // 受控：只发事件，等父组件回写 modelValue
    emitSelection(next)
  } else {
    selectedIds.value = next
    emitSelection(next)
  }
}

/** focusable：在可用的标题按钮之间移动焦点（方向键 / Home / End） */
function focusSibling(id: string, direction: 'next' | 'prev' | 'first' | 'last'): void {
  const buttons = Array.from(
    rootEl.value?.querySelectorAll<HTMLButtonElement>('[data-vt-part="expansion-panel-title"]') ??
      []
  ).filter((button) => !button.disabled)
  if (buttons.length === 0) return
  const index = buttons.findIndex((button) => button.dataset.panelId === String(id))
  let target: HTMLButtonElement | undefined
  if (direction === 'first') target = buttons[0]
  else if (direction === 'last') target = buttons[buttons.length - 1]
  else if (index >= 0) {
    const offset = direction === 'next' ? 1 : -1
    target = buttons[(index + offset + buttons.length) % buttons.length]
  }
  target?.focus()
}

onMounted(() => {
  if (props.mandatory !== 'force' || props.modelValue !== undefined) return
  if (selectedIds.value.length > 0) return
  const first = items.value.find((item) => !item.disabled.value && !props.disabled)
  if (!first) return
  selectedIds.value = [first.id]
  emitSelection([first.id])
})

provide(expansionPanelsKey, {
  variant: computed(() => props.variant),
  multiple: effectiveMultiple,
  disabled: computed(() => props.disabled),
  readonly: computed(() => props.readonly),
  focusable: computed(() => props.focusable),
  elevation: computed(() => props.elevation),
  rootEl,
  registerPanel,
  unregisterPanel,
  isPanelSelected,
  togglePanel,
  focusSibling
})
</script>

<template>
  <div
    ref="rootEl"
    v-bind="$attrs"
    class="vt-expansion-panels"
    data-vt-part="expansion-panels"
    :data-variant="variant"
    :data-disabled="disabled ? '' : undefined"
    :data-readonly="readonly ? '' : undefined"
    :data-focusable="focusable ? '' : undefined"
  >
    <slot />
  </div>
</template>
