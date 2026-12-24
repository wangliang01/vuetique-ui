<script setup lang="ts">
/**
 * SlideGroupRoot —— 无头横向 / 纵向滑动组（0 行视觉 CSS）
 *
 * 行为对齐 Vuetify 3.6.13 VSlideGroup：
 *   - 分组选择复用 useGroup（v-model、mandatory、multiple、selectedClass…）
 *   - 容器滚动 / 溢出测量、选中项自动滚入视口（centerActive 居中）
 *   - showArrows（true / 'always' / 'desktop' / 'mobile'）控制 prev / next 箭头；
 *     箭头按钮可通过 prev / next 插槽替换，默认给出本地化 aria-label
 *   - 键盘 ArrowLeft/Right（水平，RTL 反转）、ArrowUp/Down（垂直）、Home / End 移动焦点
 *   - 根元素 tabindex 0 时聚焦内容区第一个可聚焦子项；选中或聚焦后回到 -1
 *
 * DOM 钩子：data-vt-part="slide-group" / slide-group-prev / slide-group-container /
 * slide-group-content / slide-group-next，以及 data-direction / data-overflowing /
 * data-has-affixes / data-disabled。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useGroup } from '../../internal/group'
import { useConfig } from '../../config'
import { FOCUSABLE_SELECTOR } from '../../internal/focus'
import { SlideGroupKey, type SlideGroupDirection, type SlideGroupShowArrows } from './context'
import {
  calculateCenteredTarget,
  calculateUpdatedTarget,
  getClientSize,
  getOffsetSize,
  getScrollPosition,
  getScrollSize
} from './helpers'

defineOptions({ name: 'SlideGroupRoot', inheritAttrs: false })

type FocusLocation = 'next' | 'prev' | 'first' | 'last'

const MOBILE_THRESHOLDS: Record<string, number> = {
  sm: 600,
  md: 960,
  lg: 1280,
  xl: 1920,
  xxl: 2560
}

const props = withDefaults(
  defineProps<{
    modelValue?: unknown
    defaultValue?: unknown
    multiple?: boolean
    mandatory?: boolean | 'force'
    max?: number
    disabled?: boolean
    selectedClass?: string
    /** 选中项自动滚动时居中而不是只滚入视口 */
    centerActive?: boolean
    direction?: SlideGroupDirection
    /** 箭头显示策略，语义与 Vuetify 一致 */
    showArrows?: SlideGroupShowArrows
    /** 根元素标签，默认 div */
    tag?: string
    /** 箭头按钮的可访问名称（不传取 ConfigProvider locale） */
    prevLabel?: string
    nextLabel?: string
    /** 移动端断点：数字像素或阈值名 sm / md / lg / xl / xxl */
    mobileBreakpoint?: number | string
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
    multiple: false,
    mandatory: false,
    max: undefined,
    disabled: false,
    selectedClass: 'vt-slide-group-item--active',
    centerActive: false,
    direction: 'horizontal',
    showArrows: false,
    tag: 'div',
    prevLabel: undefined,
    nextLabel: undefined,
    mobileBreakpoint: 1280
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const config = useConfig()
const isRtl = computed(() => config.value.dir === 'rtl')
const group = useGroup(props, SlideGroupKey, (value) => emit('update:modelValue', value))
const { selectedIds, selectedValues, disabled } = group

const isHorizontal = computed(() => props.direction === 'horizontal')

const containerEl = ref<HTMLElement | null>(null)
const contentEl = ref<HTMLElement | null>(null)

const isOverflowing = ref(false)
const scrollOffset = ref(0)
const containerSize = ref(0)
const contentSize = ref(0)
const isFocused = ref(false)
const isMobile = ref(false)

const prevAriaLabel = computed(() => props.prevLabel ?? config.value.locale.slideGroupPrev)
const nextAriaLabel = computed(() => props.nextLabel ?? config.value.locale.slideGroupNext)

const slotProps = computed(() => ({
  next: group.next,
  prev: group.prev,
  select: group.select,
  isSelected: group.isSelected
}))

function measure() {
  const container = containerEl.value
  const content = contentEl.value
  if (!container || !content) return
  const horizontal = isHorizontal.value
  containerSize.value = getOffsetSize(horizontal, container)
  contentSize.value = getOffsetSize(horizontal, content)
  isOverflowing.value = containerSize.value + 1 < contentSize.value
}

function getMobileBreakpoint(): number {
  if (typeof props.mobileBreakpoint === 'number') return props.mobileBreakpoint
  return MOBILE_THRESHOLDS[props.mobileBreakpoint] ?? 1280
}

function updateMobile() {
  if (typeof window === 'undefined') return
  isMobile.value = window.innerWidth < getMobileBreakpoint()
}

function handleResize() {
  measure()
  updateMobile()
}

function scrollToChildren(children: HTMLElement | undefined, center = false) {
  const container = containerEl.value
  if (!container || !children) return
  const horizontal = isHorizontal.value
  const target = center
    ? calculateCenteredTarget({
        containerElement: container,
        isHorizontal: horizontal,
        selectedElement: children
      })
    : calculateUpdatedTarget({
        containerElement: container,
        isHorizontal: horizontal,
        isRtl: isRtl.value,
        selectedElement: children
      })
  scrollToPosition(target)
}

function scrollToPosition(newPosition: number) {
  if (typeof window === 'undefined') return
  const container = containerEl.value
  if (!container) return
  const horizontal = isHorizontal.value
  const offsetSize = getOffsetSize(horizontal, container)
  const scrollPosition = getScrollPosition(horizontal, isRtl.value, container)
  const scrollSize = getScrollSize(horizontal, container)
  if (scrollSize <= offsetSize || Math.abs(newPosition - scrollPosition) < 16) return
  if (horizontal && isRtl.value) {
    const { scrollWidth, offsetWidth } = container
    newPosition = scrollWidth - offsetWidth - newPosition
  }
  if (typeof container.scrollTo === 'function') {
    container.scrollTo(
      horizontal
        ? { left: newPosition, behavior: 'smooth' }
        : { top: newPosition, behavior: 'smooth' }
    )
  } else if (horizontal) {
    container.scrollLeft = newPosition
  } else {
    container.scrollTop = newPosition
  }
}

function scrollTo(location: 'prev' | 'next') {
  const horizontal = isHorizontal.value
  const direction = horizontal && isRtl.value ? -1 : 1
  const offsetStep = (location === 'prev' ? -direction : direction) * containerSize.value
  let newPosition = scrollOffset.value + offsetStep
  if (horizontal && isRtl.value && containerEl.value) {
    const { scrollWidth, offsetWidth } = containerEl.value
    newPosition += scrollWidth - offsetWidth
  }
  scrollToPosition(newPosition)
}

function onScroll(event: Event) {
  const target = event.target as HTMLElement
  scrollOffset.value = isHorizontal.value ? target.scrollLeft : target.scrollTop
}

function onFocusin(event: FocusEvent) {
  isFocused.value = true
  if (!isOverflowing.value || !contentEl.value) return
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target]
  for (const entry of path) {
    for (const child of Array.from(contentEl.value.children)) {
      if (child === entry) {
        scrollToChildren(child as HTMLElement)
        return
      }
    }
  }
}

function onFocusout() {
  isFocused.value = false
}

function focusableChildren(el: HTMLElement): HTMLElement[] {
  return Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (child) => !child.hasAttribute('disabled') && child.getAttribute('aria-hidden') !== 'true'
  )
}

function focus(location?: FocusLocation) {
  const content = contentEl.value
  if (!content) return
  let target: Element | null | undefined
  if (!location) {
    target = focusableChildren(content)[0]
  } else if (location === 'next' || location === 'prev') {
    const active = document.activeElement
    let anchor: Element | null = null
    if (active instanceof Node && content.contains(active)) {
      anchor = active
      while (anchor && anchor.parentElement !== content) anchor = anchor.parentElement
    }
    target = location === 'next' ? anchor?.nextElementSibling : anchor?.previousElementSibling
    if (!target) return focus(location === 'next' ? 'first' : 'last')
  } else if (location === 'first') {
    target = content.firstElementChild
  } else {
    target = content.lastElementChild
  }
  if (target instanceof HTMLElement) target.focus({ preventScroll: true })
}

function onFocus(event: FocusEvent) {
  if (isFocused.value) return
  const content = contentEl.value
  if (event.relatedTarget instanceof Node && content?.contains(event.relatedTarget)) return
  focus()
}

function onKeydown(event: KeyboardEvent) {
  if (!contentEl.value) return
  function toFocus(location: FocusLocation) {
    event.preventDefault()
    focus(location)
  }
  if (isHorizontal.value) {
    if (event.key === 'ArrowRight') toFocus(isRtl.value ? 'prev' : 'next')
    else if (event.key === 'ArrowLeft') toFocus(isRtl.value ? 'next' : 'prev')
  } else {
    if (event.key === 'ArrowDown') toFocus('next')
    else if (event.key === 'ArrowUp') toFocus('prev')
  }
  if (event.key === 'Home') toFocus('first')
  else if (event.key === 'End') toFocus('last')
}

const hasAffixes = computed(() => {
  const scrolled = Math.abs(scrollOffset.value) > 0
  switch (props.showArrows) {
    case 'always':
      return true
    case 'desktop':
      return !isMobile.value
    case 'mobile':
      return isMobile.value || isOverflowing.value || scrolled
    case true:
      return isOverflowing.value || scrolled
    default:
      return !isMobile.value && (isOverflowing.value || scrolled)
  }
})

const hasPrev = computed(() => Math.abs(scrollOffset.value) > 1)

const hasNext = computed(() => {
  const container = containerEl.value
  if (!container) return false
  // 读取测量结果作为响应式依赖：resize / 内容变化后重新判断能否继续滚动
  const scrollSize = Math.max(
    getScrollSize(isHorizontal.value, container),
    containerSize.value >= 0 && contentSize.value >= 0 ? contentSize.value : 0
  )
  const clientSize = getClientSize(isHorizontal.value, container)
  return scrollSize - clientSize - Math.abs(scrollOffset.value) > 1
})

const selectedIndex = computed(() => {
  if (!selectedIds.value.length) return -1
  const lastId = selectedIds.value[selectedIds.value.length - 1]
  return group.items.value.findIndex((item) => item.id === lastId)
})

let frame: number | ReturnType<typeof setTimeout> | null = null

function cancelScheduledScroll() {
  if (frame == null) return
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame as number)
  else clearTimeout(frame as ReturnType<typeof setTimeout>)
  frame = null
}

function scheduleSelectedScroll() {
  if (typeof window === 'undefined') return
  cancelScheduledScroll()
  const run = () => {
    frame = null
    measure()
    if (selectedIndex.value < 0) return
    const selected = contentEl.value?.children[selectedIndex.value] as HTMLElement | undefined
    if (selected) scrollToChildren(selected, props.centerActive)
  }
  if (typeof requestAnimationFrame === 'function') frame = requestAnimationFrame(run)
  else frame = setTimeout(run, 0)
}

watch(
  () => [selectedIds.value, containerSize.value, contentSize.value, isHorizontal.value],
  scheduleSelectedScroll
)

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  measure()
  updateMobile()
  if (typeof window !== 'undefined') window.addEventListener('resize', handleResize)
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => measure())
    if (containerEl.value) resizeObserver.observe(containerEl.value)
    if (contentEl.value) resizeObserver.observe(contentEl.value)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') window.removeEventListener('resize', handleResize)
  resizeObserver?.disconnect()
  resizeObserver = null
  cancelScheduledScroll()
})

defineExpose({
  selected: selectedValues,
  scrollTo,
  focus,
  scrollOffset
})
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="tag"
    role="group"
    data-vt-part="slide-group"
    :aria-disabled="disabled || undefined"
    :data-direction="direction"
    :data-disabled="disabled ? '' : undefined"
    :data-has-affixes="hasAffixes ? '' : undefined"
    :data-overflowing="isOverflowing ? '' : undefined"
    :tabindex="isFocused || selectedValues.length ? -1 : 0"
    @focus="onFocus"
  >
    <button
      v-if="hasAffixes"
      type="button"
      data-vt-part="slide-group-prev"
      :data-disabled="!hasPrev ? '' : undefined"
      :disabled="!hasPrev"
      :aria-label="prevAriaLabel"
      @click="hasPrev && scrollTo('prev')"
    >
      <slot name="prev" :disabled="!hasPrev" />
    </button>

    <div ref="containerEl" data-vt-part="slide-group-container" @scroll="onScroll">
      <div
        ref="contentEl"
        data-vt-part="slide-group-content"
        @focusin="onFocusin"
        @focusout="onFocusout"
        @keydown="onKeydown"
      >
        <slot v-bind="slotProps" />
      </div>
    </div>

    <button
      v-if="hasAffixes"
      type="button"
      data-vt-part="slide-group-next"
      :data-disabled="!hasNext ? '' : undefined"
      :disabled="!hasNext"
      :aria-label="nextAriaLabel"
      @click="hasNext && scrollTo('next')"
    >
      <slot name="next" :disabled="!hasNext" />
    </button>
  </Primitive>
</template>
