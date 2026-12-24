<script setup lang="ts">
/**
 * MenuRoot —— 无头菜单根（0 行视觉 CSS）
 *
 * 负责：
 *   - 展开状态（受控 open / 非受控 defaultOpen）与 open-on-hover / open-on-focus 延迟
 *   - 触发器与内容分离：通过 activators prop（ref 回调 + ARIA + 事件）绑定任意触发元素，
 *     或由 MenuTrigger 直接渲染 / 绑定外部元素
 *   - 焦点管理：打开聚焦第一个可聚焦子元素（或内容容器），Esc / Tab 边界归还触发器，
 *     内容内方向键 / Home / End / Tab 在可聚焦项间移动
 *   - close-on-content-click：点击内容后收起
 * 关闭（点外 / Esc）由 MenuContent 里的 useDismissableLayer 负责。
 */
import { computed, nextTick, provide, ref, watch } from 'vue'
import { useControllableState } from '../../internal/useControllableState'
import { getFocusableElements } from '../../internal/focus'
import { useVtId } from '../../internal/useId'
import { MenuKey, type MenuCloseOptions, type MenuContext, type MenuFocusOptions } from './context'

defineOptions({ name: 'MenuRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控展开状态（v-model:open）。不传则用 defaultOpen 进入非受控模式 */
    open?: boolean
    /** 非受控模式的初始展开状态 */
    defaultOpen?: boolean
    disabled?: boolean
    /** 点击内容后收起，默认 true（对齐 Vuetify VMenu） */
    closeOnContentClick?: boolean
    /** 悬停触发器打开（默认 300ms 后） */
    openOnHover?: boolean
    /** 聚焦触发器打开（不传时跟随 openOnHover） */
    openOnFocus?: boolean
    /** 点击触发器切换（不传时非悬停 / 非聚焦模式为 true） */
    openOnClick?: boolean
    openDelay?: number
    closeDelay?: number
  }>(),
  {
    open: undefined,
    defaultOpen: false,
    disabled: false,
    closeOnContentClick: true,
    openOnHover: false,
    openOnFocus: undefined,
    openOnClick: undefined,
    openDelay: 300,
    closeDelay: 250
  }
)

const emit = defineEmits<{
  'update:open': [open: boolean]
}>()

const [isOpen, setOpen] = useControllableState<boolean>({
  prop: () => props.open,
  defaultProp: props.defaultOpen,
  onChange: (next) => emit('update:open', next)
})

const disabled = computed(() => props.disabled)
const closeOnContentClick = computed(() => props.closeOnContentClick)

const triggerEl = ref<HTMLElement | null>(null)
const contentEl = ref<HTMLElement | null>(null)
const contentId = useVtId('vt-menu-content')

function setTriggerEl(el: HTMLElement | null) {
  triggerEl.value = el
}

function setContentEl(el: HTMLElement | null) {
  contentEl.value = el
}

const openOnClickEnabled = computed(() => props.openOnClick ?? !props.openOnHover)
const openOnFocusEnabled = computed(() => props.openOnFocus ?? props.openOnHover)

/* ---------- 悬停 / 聚焦延迟 ---------- */

let openTimer: ReturnType<typeof setTimeout> | undefined
let closeTimer: ReturnType<typeof setTimeout> | undefined

function clearTimers() {
  if (openTimer !== undefined) clearTimeout(openTimer)
  if (closeTimer !== undefined) clearTimeout(closeTimer)
  openTimer = undefined
  closeTimer = undefined
}

function scheduleOpen() {
  if (props.disabled) return
  if (closeTimer !== undefined) {
    clearTimeout(closeTimer)
    closeTimer = undefined
  }
  if (isOpen.value || openTimer !== undefined) return
  openTimer = setTimeout(() => {
    openTimer = undefined
    if (!props.disabled) setOpen(true)
  }, props.openDelay)
}

function scheduleClose() {
  if (openTimer !== undefined) {
    clearTimeout(openTimer)
    openTimer = undefined
  }
  if (!isOpen.value || closeTimer !== undefined) return
  closeTimer = setTimeout(() => {
    closeTimer = undefined
    setOpen(false)
  }, props.closeDelay)
}

/* ---------- 可聚焦子元素与焦点管理 ---------- */

function getFocusableItems(): HTMLElement[] {
  const root = contentEl.value
  return root ? getFocusableElements(root) : []
}

function focusContent(edge: 'first' | 'last' = 'first') {
  nextTick(() => {
    if (!isOpen.value) return
    const items = getFocusableItems()
    const target = items.length ? items[edge === 'last' ? items.length - 1 : 0] : contentEl.value
    target?.focus()
  })
}

function focusTrigger() {
  triggerEl.value?.focus()
}

/* ---------- 开关 ---------- */

function openMenu(options: MenuFocusOptions = {}) {
  if (props.disabled) return
  clearTimers()
  setOpen(true)
  const focus = options.focus ?? 'first'
  if (focus !== 'none') focusContent(focus)
}

function closeMenu(options: MenuCloseOptions = {}) {
  clearTimers()
  if (isOpen.value) setOpen(false)
  if (options.restoreFocus) focusTrigger()
}

function toggleMenu() {
  if (props.disabled) return
  if (isOpen.value) closeMenu()
  else openMenu()
}

/* ---------- 触发器事件 ---------- */

function syncTriggerFromEvent(event?: Event) {
  const target = event?.currentTarget
  if (target instanceof HTMLElement) setTriggerEl(target)
}

function resolveElement(value: unknown): HTMLElement | null {
  if (!value) return null
  if (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement) return value
  if (typeof value === 'object') {
    const el = (value as { $el?: unknown }).$el
    if (typeof HTMLElement !== 'undefined' && el instanceof HTMLElement) return el
  }
  return null
}

function setTriggerFromRef(value: unknown) {
  const el = resolveElement(value)
  if (el) setTriggerEl(el)
}

function handleTriggerClick(event?: MouseEvent) {
  syncTriggerFromEvent(event)
  if (props.disabled || !openOnClickEnabled.value) return
  if (isOpen.value) closeMenu()
  else openMenu({ focus: 'first' })
}

function handleTriggerKeydown(event: KeyboardEvent) {
  syncTriggerFromEvent(event)
  if (props.disabled) return

  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const edge = event.key === 'ArrowDown' ? 'first' : 'last'
    if (isOpen.value) focusContent(edge)
    else openMenu({ focus: edge })
    return
  }

  if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault()
    closeMenu({ restoreFocus: true })
    return
  }

  if (event.key === 'Tab' && isOpen.value) {
    event.preventDefault()
    focusContent(event.shiftKey ? 'last' : 'first')
  }
}

function handleTriggerEnter(event?: MouseEvent) {
  syncTriggerFromEvent(event)
  if (props.disabled || !props.openOnHover) return
  scheduleOpen()
}

function handleTriggerLeave() {
  if (props.disabled || !props.openOnHover) return
  scheduleClose()
}

function handleTriggerFocus(event?: FocusEvent) {
  syncTriggerFromEvent(event)
  if (props.disabled || !openOnFocusEnabled.value) return
  scheduleOpen()
}

function handleTriggerBlur() {
  if (props.disabled || !openOnFocusEnabled.value) return
  scheduleClose()
}

/* ---------- 内容事件 ---------- */

function handleContentClick() {
  if (props.disabled) return
  if (props.closeOnContentClick) closeMenu()
}

function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false
  if (target instanceof HTMLTextAreaElement) return true
  if (target instanceof HTMLInputElement && target.closest('form')) return true
  return target.isContentEditable
}

function handleContentKeydown(event: KeyboardEvent) {
  const key = event.key

  if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
    const items = getFocusableItems()
    if (!items.length) return
    event.preventDefault()
    const current = items.indexOf(document.activeElement as HTMLElement)
    let nextIndex: number
    if (key === 'Home') nextIndex = 0
    else if (key === 'End') nextIndex = items.length - 1
    else if (key === 'ArrowDown') nextIndex = current < 0 ? 0 : (current + 1) % items.length
    else nextIndex = current <= 0 ? items.length - 1 : current - 1
    items[nextIndex].focus()
    return
  }

  if (key === 'Enter' && props.closeOnContentClick) {
    // 表单文本输入里的 Enter 归输入框自己处理
    if (isTextEntryTarget(event.target)) return
    closeMenu()
    return
  }

  if (key === 'Tab') {
    const items = getFocusableItems()
    if (!items.length) {
      closeMenu({ restoreFocus: true })
      return
    }
    const current = items.indexOf(document.activeElement as HTMLElement)
    const nextIndex = event.shiftKey ? current - 1 : current + 1
    if (current < 0) {
      event.preventDefault()
      items[event.shiftKey ? items.length - 1 : 0].focus()
    } else if (nextIndex >= 0 && nextIndex < items.length) {
      event.preventDefault()
      items[nextIndex].focus()
    } else {
      // 到达边界：关闭并把焦点还给触发器；不 preventDefault，让浏览器从触发器继续 Tab
      closeMenu({ restoreFocus: true })
    }
  }
}

function handleContentEnter() {
  if (!props.openOnHover && !openOnFocusEnabled.value) return
  if (closeTimer !== undefined) {
    clearTimeout(closeTimer)
    closeTimer = undefined
  }
}

function handleContentLeave() {
  if (!props.openOnHover && !openOnFocusEnabled.value) return
  scheduleClose()
}

/* ---------- 供触发器插槽绑定 ---------- */

const activatorProps = computed<Record<string, unknown>>(() => ({
  ref: setTriggerFromRef,
  'aria-haspopup': 'menu',
  'aria-expanded': isOpen.value ? 'true' : 'false',
  'aria-controls': isOpen.value ? contentId : undefined,
  'aria-disabled': props.disabled ? 'true' : undefined,
  onClick: handleTriggerClick,
  onKeydown: handleTriggerKeydown,
  onMouseenter: handleTriggerEnter,
  onMouseleave: handleTriggerLeave,
  onFocus: handleTriggerFocus,
  onBlur: handleTriggerBlur
}))

/* ---------- 状态联动 ---------- */

watch(
  () => props.disabled,
  (value) => {
    if (value) closeMenu()
  }
)

watch(isOpen, (open) => {
  if (!open) clearTimers()
})

const context: MenuContext = {
  isOpen,
  disabled,
  closeOnContentClick,
  triggerEl,
  setTriggerEl,
  contentEl,
  setContentEl,
  contentId,
  openMenu,
  closeMenu,
  toggleMenu,
  activatorProps,
  handleTriggerClick,
  handleTriggerKeydown,
  handleTriggerEnter,
  handleTriggerLeave,
  handleTriggerFocus,
  handleTriggerBlur,
  handleContentClick,
  handleContentKeydown,
  handleContentEnter,
  handleContentLeave,
  focusTrigger
}

provide(MenuKey, context)
</script>

<template>
  <slot
    :open="isOpen"
    :activatorProps="activatorProps"
    :closeMenu="closeMenu"
    :openMenu="openMenu"
    :toggleMenu="toggleMenu"
  />
</template>
