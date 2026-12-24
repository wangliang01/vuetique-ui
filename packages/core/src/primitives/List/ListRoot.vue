<script setup lang="ts">
/**
 * ListRoot —— 无头列表（0 行视觉 CSS）
 *
 * 职责：选中 / 展开状态（均支持受控 + 非受控）、键盘焦点导航（↑ / ↓ / Home / End）、
 * role="list" 与可聚焦容器（tabindex），并输出 data-vt-part / data-density / data-nav 等钩子。
 * 列表项布局、缩进与颜色全部由皮肤层完成（见 @vuetique/ui 的 list.css）。
 */
import { computed, onBeforeUnmount, provide, ref } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useControllableState } from '../../internal/useControllableState'
import { ListKey, type ListContext, type ListDensity, type ListLines } from './context'

defineOptions({ name: 'ListRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 密度（列表项行高与内边距）：default / comfortable / compact */
    density?: ListDensity
    /** 导航样式：列表与列表项左右内边距收窄、列表项加圆角（与 Vuetify nav 一致） */
    nav?: boolean
    /** 列表项行数：one / two / three；false 不限制 */
    lines?: ListLines
    /** 激活色（语义色名，如 primary），由皮肤映射到 --vt-color-* */
    color?: string
    disabled?: boolean
    /** 受控选中项 value 列表（v-model:selected）。不传则用 defaultSelected */
    selected?: unknown[]
    /** 非受控模式的初始选中项 */
    defaultSelected?: unknown[]
    /** 必选：不能取消唯一选中项 */
    mandatory?: boolean
    /** 受控展开的分组 value 列表（v-model:opened）。不传则用 defaultOpened */
    opened?: unknown[]
    /** 非受控模式的初始展开分组 */
    defaultOpened?: unknown[]
    /** 分组展开图标（不传则由皮肤提供默认图标） */
    expandIcon?: string
    /** 分组收起图标 */
    collapseIcon?: string
    /** 渲染的标签，默认 div */
    as?: string
    /** 列表角色，默认 list（可改为 navigation / menu 等） */
    role?: string
  }>(),
  {
    density: 'default',
    nav: false,
    lines: 'one',
    color: undefined,
    disabled: false,
    selected: undefined,
    defaultSelected: () => [],
    mandatory: false,
    opened: undefined,
    defaultOpened: () => [],
    expandIcon: undefined,
    collapseIcon: undefined,
    as: 'div',
    role: 'list'
  }
)

const emit = defineEmits<{
  'update:selected': [value: unknown[]]
  'update:opened': [value: unknown[]]
}>()

const [selected, setSelected] = useControllableState<unknown[]>({
  prop: () => props.selected,
  defaultProp: props.defaultSelected,
  onChange: (value) => emit('update:selected', value)
})

const [opened, setOpened] = useControllableState<unknown[]>({
  prop: () => props.opened,
  defaultProp: props.defaultOpened,
  onChange: (value) => emit('update:opened', value)
})

/* ---------- 选择（单选策略） ---------- */

function select(value: unknown, next: boolean): void {
  const current = selected.value
  const isSelected = current.some((item) => item === value)
  if (next) {
    // 已经是唯一选中项时避免重复 emit
    if (current.length === 1 && current[0] === value) return
    setSelected([value])
    return
  }
  if (!isSelected) return
  // mandatory：不能取消唯一选中项（Vuetify VList mandatory 行为）
  if (props.mandatory && current.length === 1) return
  setSelected([])
}

/* ---------- 分组展开 ---------- */

const groupParents = new Map<unknown, unknown | undefined>()

function registerGroup(value: unknown, parent: unknown | undefined): () => void {
  groupParents.set(value, parent)
  return () => {
    groupParents.delete(value)
  }
}

function open(value: unknown, next: boolean): void {
  const current = new Set(opened.value)
  if (next) {
    // 展开嵌套分组时把祖先分组一并展开（Vuetify multipleOpenStrategy 行为），
    // 祖先在前、自身在后，产出稳定的展开顺序
    const ancestors: unknown[] = []
    let parent = groupParents.get(value)
    while (parent !== undefined && !current.has(parent)) {
      ancestors.unshift(parent)
      parent = groupParents.get(parent)
    }
    ancestors.forEach((ancestor) => current.add(ancestor))
    current.add(value)
  } else {
    current.delete(value)
  }
  setOpened([...current])
}

/* ---------- prepend 追踪（分组缩进） ---------- */

const hasPrepend = ref(false)

function markPrepend(): void {
  hasPrepend.value = true
}

/* ---------- 键盘焦点导航（roving focus） ---------- */

const primitiveRef = ref<{ $el?: unknown } | null>(null)
const isFocused = ref(false)

const FOCUSABLE_SELECTOR = [
  'button:not([tabindex="-1"]):not([disabled])',
  '[href]:not([tabindex="-1"])',
  'input:not([type="hidden"]):not([tabindex="-1"]):not([disabled])',
  'select:not([tabindex="-1"]):not([disabled])',
  'textarea:not([tabindex="-1"]):not([disabled])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])'
].join(', ')

function getElement(): HTMLElement | null {
  const el = primitiveRef.value?.$el
  return el instanceof HTMLElement ? el : null
}

/** v-show 收起的分组用内联 display: none 隐藏；happy-dom 里 offsetParent 不可靠，直接看内联样式 */
function isVisible(el: HTMLElement): boolean {
  let node: HTMLElement | null = el
  while (node) {
    if (node.hidden || node.style.display === 'none') return false
    node = node.parentElement
  }
  return true
}

function focusableChildren(): HTMLElement[] {
  const root = getElement()
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isVisible)
}

function focusChild(location?: 'next' | 'prev' | 'first' | 'last'): void {
  const root = getElement()
  if (!root) return
  const focusable = focusableChildren()
  if (focusable.length === 0) return
  if (!location) {
    if (root === document.activeElement || !root.contains(document.activeElement)) {
      focusable[0].focus()
    }
    return
  }
  if (location === 'first') {
    focusable[0].focus()
    return
  }
  if (location === 'last') {
    focusable[focusable.length - 1].focus()
    return
  }
  const index = focusable.indexOf(document.activeElement as HTMLElement)
  const nextIndex = index + (location === 'next' ? 1 : -1)
  if (nextIndex >= 0 && nextIndex < focusable.length) {
    focusable[nextIndex].focus()
    return
  }
  // 到边界后回绕（与 Vuetify focusChild 一致）
  focusable[location === 'next' ? 0 : focusable.length - 1].focus()
}

function handleFocus(): void {
  focusChild()
}

function handleFocusin(): void {
  isFocused.value = true
}

function handleFocusout(): void {
  isFocused.value = false
}

function handleMousedown(): void {
  isFocused.value = true
}

const NAVIGATION_KEYS: Record<string, 'next' | 'prev' | 'first' | 'last'> = {
  ArrowDown: 'next',
  ArrowUp: 'prev',
  Home: 'first',
  End: 'last'
}

function handleKeydown(event: KeyboardEvent): void {
  const target = event.target as HTMLElement | null
  // 输入框内的方向键属于输入本身（与 Vuetify 一致）
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
  const location = NAVIGATION_KEYS[event.key]
  if (!location) return
  event.preventDefault()
  focusChild(location)
}

/* ---------- 上下文 ---------- */

provide(ListKey, {
  selected: computed(() => selected.value),
  opened: computed(() => opened.value),
  density: computed(() => props.density),
  lines: computed(() => props.lines),
  nav: computed(() => props.nav),
  disabled: computed(() => props.disabled),
  color: computed(() => props.color),
  expandIcon: computed(() => props.expandIcon),
  collapseIcon: computed(() => props.collapseIcon),
  hasPrepend,
  markPrepend,
  select,
  open,
  registerGroup
} as ListContext)

onBeforeUnmount(() => {
  groupParents.clear()
})

defineExpose({
  focus: focusChild,
  select,
  open
})
</script>

<template>
  <Primitive
    ref="primitiveRef"
    v-bind="$attrs"
    :as="as"
    :role="role"
    data-vt-part="list"
    :data-density="density"
    :data-lines="lines === false ? undefined : lines"
    :data-nav="nav ? '' : undefined"
    :data-color="color"
    :data-has-prepend="hasPrepend ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :tabindex="disabled || isFocused ? -1 : 0"
    :aria-disabled="disabled || undefined"
    @focusin="handleFocusin"
    @focusout="handleFocusout"
    @focus="handleFocus"
    @mousedown="handleMousedown"
    @keydown="handleKeydown"
  >
    <slot />
  </Primitive>
</template>
