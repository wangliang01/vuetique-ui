<script setup lang="ts">
/**
 * VtTooltip —— 悬浮提示（对齐 Vuetify VTooltip 的常用子集 + Vuetique 默认主题 默认值）。
 *
 * 覆盖 管理后台模板里的实际用法：location（默认 top，取自 默认主题默认值）、open-delay、
 * 文本 / content 插槽、activator="parent" 与 #activator 插槽、v-model 受控、open-on-click /
 * open-on-focus / open-on-hover、text、scroll-strategy="close" 与 transition。
 *
 * 无头行为（状态、延迟、定位、Escape / 外点关闭）在 @vuetique/core 的 useTooltip；
 * 这里只做 Vuetify 词汇映射、Portal 传送、过渡与默认皮肤类名（样式见 styles/tooltip.css）。
 */
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue'
import type { Placement } from '@floating-ui/vue'
import { Portal, useConfig, useTooltip } from '@vuetique/core'
import type { TooltipLocation, TooltipTransition } from './types'

defineOptions({ name: 'VtTooltip', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控展开状态（v-model）；不传时为非受控 */
    modelValue?: boolean
    /** 非受控初始展开状态 */
    defaultOpen?: boolean
    /** 触发元素：'parent' 绑定到父元素（Vuetify 写法）；其它字符串按 CSS 选择器查找 */
    activator?: string
    /** 弹出方向（Vuetify location 词汇：top / bottom / start / end / left / right，可带第二个词） */
    location?: TooltipLocation
    /** 与触发元素的间距（px） */
    offset?: number | string
    /** 悬停 / 聚焦后延迟展开的毫秒数 */
    openDelay?: number | string
    /** 移出 / 失焦后延迟关闭的毫秒数 */
    closeDelay?: number | string
    /** 悬停触发，默认 true（对齐 Vuetify VTooltip） */
    openOnHover?: boolean
    /** 聚焦触发；不传时跟随 openOnHover */
    openOnFocus?: boolean
    /** 点击触发；不传时仅在 hover / focus 都关闭时开启 */
    openOnClick?: boolean
    /** 滚动策略：reposition 跟随重新定位；close 滚动时关闭（对齐 Vuetify scroll-strategy） */
    scrollStrategy?: 'reposition' | 'close'
    /** 过渡名（Vuetify 过渡名）；false 关闭过渡；不传时进场 scale、离场 fade */
    transition?: TooltipTransition
    /** 提示文案（默认插槽与 content 插槽为空时使用） */
    text?: string
    /** 提示内容元素 id（aria-describedby 的目标） */
    id?: string
  }>(),
  {
    // 显式 undefined：避免 Vue Boolean prop 把未传值转成 false，破坏受控 / 未传的语义
    modelValue: undefined,
    defaultOpen: false,
    activator: undefined,
    location: 'top',
    offset: 10,
    openDelay: 0,
    closeDelay: 0,
    openOnHover: true,
    openOnFocus: undefined,
    openOnClick: undefined,
    scrollStrategy: 'reposition',
    transition: undefined,
    text: undefined,
    id: undefined
  }
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

const slots = useSlots()
const hasActivatorSlot = Boolean(slots.activator)
const config = useConfig()

const BLOCK_SIDES = ['top', 'bottom']
const TRANSITIONS: Record<string, string> = {
  'fade-transition': 'vt-fade-transition',
  'scale-transition': 'vt-scale-transition',
  'scroll-x-transition': 'vt-scroll-x-transition',
  'scroll-y-transition': 'vt-scroll-y-transition'
}

/** Vuetify logical side / align → 物理方向（RTL 时 start / end 互换） */
function toPhysical(token: string, dir: 'ltr' | 'rtl'): string {
  if (token === 'start') return dir === 'rtl' ? 'right' : 'left'
  if (token === 'end') return dir === 'rtl' ? 'left' : 'right'
  return token
}

/**
 * Vuetify location → Floating UI Placement。
 * 与 VTooltip 一致：单 token 自动补 center（location="top" → top center）；RTL 时 start / end 互换。
 */
function resolvePlacement(location: string, dir: 'ltr' | 'rtl'): Placement {
  const [rawSide = 'top', rawAlign = 'center'] = location.trim().split(/\s+/)
  const side = toPhysical(rawSide, dir)
  const blockSide = BLOCK_SIDES.includes(side)
  const isSide = blockSide || side === 'left' || side === 'right'
  const resolvedSide: 'top' | 'bottom' | 'left' | 'right' = isSide
    ? (side as 'top' | 'bottom' | 'left' | 'right')
    : 'top'
  const align = toPhysical(rawAlign, dir)

  if (blockSide || !isSide) {
    if (align === 'start' || align === 'left') return `${resolvedSide}-start`
    if (align === 'end' || align === 'right') return `${resolvedSide}-end`
    return resolvedSide as Placement
  }
  if (align === 'top' || align === 'start' || align === 'left') {
    return `${resolvedSide}-start`
  }
  if (align === 'bottom' || align === 'end' || align === 'right') return `${resolvedSide}-end`
  return resolvedSide as Placement
}

const placement = computed<Placement>(() => resolvePlacement(props.location, config.value.dir))

const tip = useTooltip({
  open: () => props.modelValue,
  defaultOpen: props.defaultOpen,
  openDelay: () => props.openDelay,
  closeDelay: () => props.closeDelay,
  openOnHover: () => props.openOnHover,
  openOnFocus: () => props.openOnFocus,
  openOnClick: () => props.openOnClick,
  id: () => props.id,
  placement,
  offset: () => props.offset,
  onOpenChange: (next) => emit('update:modelValue', next)
})

const { isOpen, contentId, contentEl, triggerProps, floatingStyles, side, align, bindElement } = tip

/* ---------- 过渡 ---------- */

function resolveTransition(open: boolean): string | false {
  if (props.transition === false) return false
  if (typeof props.transition === 'string') {
    return TRANSITIONS[props.transition] ?? 'vt-fade-transition'
  }
  // Vuetify VTooltip 默认：进场 scale-transition，离场 fade-transition
  return open ? 'vt-scale-transition' : 'vt-fade-transition'
}

const transitionName = computed(() => resolveTransition(isOpen.value))

// 离场过渡播放期间保持 Portal 挂载；SSR 默认关闭时不输出任何 Teleport 标记，避免 hydration mismatch
const rendered = ref(false)
function handleAfterLeave(): void {
  rendered.value = false
}

watch(
  isOpen,
  (open) => {
    if (open) rendered.value = true
  },
  { immediate: true }
)

/* ---------- scroll-strategy="close" ---------- */

function handleScroll(): void {
  tip.close()
}

watch(isOpen, (open) => {
  if (typeof window === 'undefined') return
  if (open && props.scrollStrategy === 'close') {
    window.addEventListener('scroll', handleScroll, true)
  } else {
    window.removeEventListener('scroll', handleScroll, true)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') window.removeEventListener('scroll', handleScroll, true)
})

/* ---------- activator="parent" / 选择器 ---------- */

const anchorEl = ref<HTMLElement | null>(null)

function resolveActivatorElement(): HTMLElement | null {
  if (!props.activator) return null
  if (props.activator === 'parent') {
    let el = anchorEl.value?.parentElement ?? null
    // Vuetify 在 VBtn 等组件的内部包裹层标了 data-no-activator，跳过它们绑定到真正的外层元素
    while (el?.hasAttribute('data-no-activator')) el = el.parentElement
    return el
  }
  if (typeof document === 'undefined') return null
  try {
    return document.querySelector<HTMLElement>(props.activator)
  } catch {
    return null
  }
}

let mounted = false

onMounted(() => {
  mounted = true
  if (props.activator && !hasActivatorSlot) bindElement(resolveActivatorElement())
})

watch(
  () => props.activator,
  () => {
    if (mounted && !hasActivatorSlot) bindElement(resolveActivatorElement())
  }
)
</script>

<template>
  <template v-if="!hasActivatorSlot && activator">
    <span ref="anchorEl" class="vt-tooltip-anchor" aria-hidden="true" hidden />
  </template>

  <template v-if="hasActivatorSlot">
    <slot name="activator" :is-active="isOpen" :props="triggerProps" />
  </template>

  <Portal v-if="rendered">
    <Transition
      :name="transitionName || undefined"
      :css="transitionName !== false"
      appear
      @after-leave="handleAfterLeave"
    >
      <div
        v-if="isOpen"
        ref="contentEl"
        v-bind="$attrs"
        :id="contentId"
        role="tooltip"
        class="vt-tooltip"
        data-vt-part="tooltip"
        data-state="open"
        :data-side="side"
        :data-align="align"
        :style="floatingStyles"
      >
        <slot name="content">
          <slot>{{ text }}</slot>
        </slot>
      </div>
    </Transition>
  </Portal>
</template>
