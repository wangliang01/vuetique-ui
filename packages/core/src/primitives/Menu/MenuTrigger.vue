<script setup lang="ts">
/**
 * MenuTrigger —— 无头触发器
 *
 * 两种形态：
 *   - 不传 activator：渲染自己的触发器元素（Primitive，默认 <button type="button">），
 *     适合无头复合用法，默认插槽可放触发器内容
 *   - 传 activator：渲染一个隐藏锚点，把触发器绑定到外部元素（对齐 Vuetify VMenu activator）：
 *       'parent'        锚点的父元素，并跳过带 data-no-activator 的包裹层（如 VtBtn 的内容 span）
 *       CSS 选择器        document.querySelector
 *       HTMLElement / 组件实例（取其 $el）
 *     绑定时写入 aria-haspopup / aria-expanded / aria-controls / aria-disabled，卸载时还原原值
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type ComponentPublicInstance
} from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useMenuContext } from './context'

defineOptions({ name: 'MenuTrigger', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 外部触发器：'parent' | CSS 选择器 | HTMLElement | 组件实例（取 $el） */
    activator?: 'parent' | string | HTMLElement | ComponentPublicInstance | null
    /** 无 activator 时：把属性合并到唯一子元素 */
    asChild?: boolean
    /** 无 activator 时：渲染的标签，默认 button */
    as?: string
  }>(),
  { activator: undefined, asChild: false, as: 'button' }
)

const context = useMenuContext()

/* ---------- 形态 A：绑定外部 activator ---------- */

const anchorEl = ref<HTMLElement | null>(null)
let boundEl: HTMLElement | null = null
let savedAttrs: Record<string, string | null> | null = null

const MANAGED_ATTRS = ['aria-haspopup', 'aria-expanded', 'aria-controls', 'aria-disabled'] as const

function resolveActivator(): HTMLElement | null {
  const activator = props.activator
  if (!activator) return null
  if (activator === 'parent') {
    let el = anchorEl.value?.parentElement ?? null
    while (el && el.hasAttribute('data-no-activator')) el = el.parentElement
    return el
  }
  if (typeof activator === 'string') {
    return document.querySelector<HTMLElement>(activator)
  }
  if (activator instanceof HTMLElement) return activator
  const el = (activator as { $el?: unknown }).$el
  return el instanceof HTMLElement ? el : null
}

function applyAria() {
  if (!boundEl) return
  boundEl.setAttribute('aria-haspopup', 'menu')
  boundEl.setAttribute('aria-expanded', context.isOpen.value ? 'true' : 'false')
  if (context.isOpen.value) boundEl.setAttribute('aria-controls', context.contentId)
  else boundEl.removeAttribute('aria-controls')
  if (context.disabled.value) boundEl.setAttribute('aria-disabled', 'true')
  else boundEl.removeAttribute('aria-disabled')
}

function onBoundClick(event: MouseEvent) {
  context.handleTriggerClick(event)
}
function onBoundKeydown(event: KeyboardEvent) {
  context.handleTriggerKeydown(event)
}
function onBoundEnter(event: MouseEvent) {
  context.handleTriggerEnter(event)
}
function onBoundLeave(event: MouseEvent) {
  context.handleTriggerLeave(event)
}
function onBoundFocus(event: FocusEvent) {
  context.handleTriggerFocus(event)
}
function onBoundBlur(event: FocusEvent) {
  context.handleTriggerBlur(event)
}

function bindActivator() {
  const el = resolveActivator()
  if (!el) return
  boundEl = el
  savedAttrs = {}
  for (const name of MANAGED_ATTRS) savedAttrs[name] = el.getAttribute(name)
  applyAria()
  context.setTriggerEl(el)
  el.addEventListener('click', onBoundClick)
  el.addEventListener('keydown', onBoundKeydown)
  el.addEventListener('mouseenter', onBoundEnter)
  el.addEventListener('mouseleave', onBoundLeave)
  el.addEventListener('focus', onBoundFocus)
  el.addEventListener('blur', onBoundBlur)
}

function unbindActivator() {
  if (boundEl) {
    boundEl.removeEventListener('click', onBoundClick)
    boundEl.removeEventListener('keydown', onBoundKeydown)
    boundEl.removeEventListener('mouseenter', onBoundEnter)
    boundEl.removeEventListener('mouseleave', onBoundLeave)
    boundEl.removeEventListener('focus', onBoundFocus)
    boundEl.removeEventListener('blur', onBoundBlur)
    if (savedAttrs) {
      for (const name of MANAGED_ATTRS) {
        const original = savedAttrs[name]
        if (original === null) boundEl.removeAttribute(name)
        else boundEl.setAttribute(name, original)
      }
    }
  }
  boundEl = null
  savedAttrs = null
  context.setTriggerEl(null)
}

watch([context.isOpen, context.disabled], applyAria)

/* ---------- 形态 B：自己渲染触发器 ---------- */

const primitiveRef = ref<ComponentPublicInstance | null>(null)

function syncPrimitiveEl() {
  const el = primitiveRef.value?.$el
  context.setTriggerEl(el instanceof HTMLElement ? el : null)
}

onMounted(() => {
  if (props.activator) {
    // 等父组件挂载完成后再解析 parent / 选择器目标
    nextTick(bindActivator)
  } else {
    syncPrimitiveEl()
  }
})

watch(
  () => props.activator,
  () => {
    if (props.activator) {
      unbindActivator()
      nextTick(bindActivator)
    } else {
      unbindActivator()
      syncPrimitiveEl()
    }
  }
)

onBeforeUnmount(() => {
  if (props.activator) unbindActivator()
  else context.setTriggerEl(null)
})
</script>

<template>
  <span v-if="activator" ref="anchorEl" hidden data-vt-part="menu-trigger-anchor" />
  <Primitive
    v-else
    ref="primitiveRef"
    :as="as"
    :as-child="asChild"
    :type="asChild ? undefined : 'button'"
    aria-haspopup="menu"
    :aria-expanded="context.isOpen.value ? 'true' : 'false'"
    :aria-controls="context.isOpen.value ? context.contentId : undefined"
    :aria-disabled="context.disabled.value ? 'true' : undefined"
    data-vt-part="menu-trigger"
    :data-state="context.isOpen.value ? 'open' : 'closed'"
    :data-disabled="context.disabled.value ? '' : undefined"
    @click="context.handleTriggerClick"
    @keydown="context.handleTriggerKeydown"
    @mouseenter="context.handleTriggerEnter"
    @mouseleave="context.handleTriggerLeave"
    @focus="context.handleTriggerFocus"
    @blur="context.handleTriggerBlur"
  >
    <slot :open="context.isOpen.value" />
  </Primitive>
</template>
