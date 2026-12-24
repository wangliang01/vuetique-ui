<script setup lang="ts">
/**
 * VtTabs —— 标签页容器（对齐 Vuetify 3.6.13 VTabs / VSlideGroup 常用子集）。
 *
 * 无头选择状态复用 @vuetique/core 的 useGroup（v-model / mandatory / 禁用跳过），
 * 这里补上：
 *   - 横向 / 纵向 tablist 语义（role="tablist"、aria-orientation）与 roving tabindex
 *   - 键盘循环：ArrowLeft/Right（横向，RTL 反转）或 ArrowUp/Down（纵向）、Home/End，
 *     移动焦点并同时切换选中项（自动激活，符合 WAI-ARIA Tabs 模式）
 *   - 滑动指示条容器（滑块由 VtTab 自身渲染）与 grow / alignTabs / density / height
 *   - showArrows 溢出箭头（always / desktop / mobile / never / true）与 centerActive
 *
 * DOM 钩子：data-vt-part="tabs" / tabs-prev / tabs-container / tabs-content / tabs-next，
 * 状态属性：data-direction / data-density / data-align-tabs / data-grow / data-color /
 * data-slider-color / data-show-arrows / data-has-affixes / data-overflowing。
 * 样式见 styles/tabs.css。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'
import type { InjectionKey } from 'vue'
import { useConfig, useGroup, type GroupContext } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import {
  TabsKey,
  isCssColor,
  isSemanticColor,
  type TabsAlign,
  type TabsContext,
  type TabsDensity,
  type TabsDirection,
  type TabsShowArrows
} from './tabsContext'

defineOptions({ name: 'VtTabs', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model），string | number */
    modelValue?: string | number
    /** 标签排列方向，默认 horizontal */
    direction?: TabsDirection
    /** 标签对齐：start / title / center / end */
    alignTabs?: TabsAlign
    /** 标签平分可用宽度 */
    grow?: boolean
    /** 指示条颜色（语义色或 CSS 颜色）；不传沿用 currentColor */
    sliderColor?: string
    /** 激活标签颜色（语义色或 CSS 颜色），默认 primary（默认主题默认值） */
    color?: string
    /** 溢出箭头显示策略，默认 never */
    showArrows?: TabsShowArrows
    /** 密度：default 48px / comfortable 44px / compact 36px（默认主题默认 comfortable） */
    density?: TabsDensity
    /** 标签高度（数字按 px，或 CSS 长度），覆盖 density 默认值 */
    height?: number | string
    /** true：始终保留一项；'force'：未选中时挂载后自动选第一项可用标签 */
    mandatory?: boolean | 'force'
    /** 选中标签滚动到容器中间 */
    centerActive?: boolean
  }>(),
  {
    modelValue: undefined,
    direction: 'horizontal',
    alignTabs: 'start',
    grow: false,
    sliderColor: undefined,
    color: 'primary',
    showArrows: 'never',
    density: 'comfortable',
    height: undefined,
    mandatory: 'force',
    centerActive: false
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const TabsGroupKey: InjectionKey<GroupContext> = Symbol('vt-tabs-group')
const group = useGroup(props, TabsGroupKey, (value) => emit('update:modelValue', value))

const config = useConfig()
const isRtl = computed(() => config.value.dir === 'rtl')
const isHorizontal = computed(() => props.direction === 'horizontal')

const semanticColor = computed(() =>
  props.color && isSemanticColor(props.color) ? props.color : undefined
)
const semanticSliderColor = computed(() =>
  props.sliderColor && isSemanticColor(props.sliderColor) ? props.sliderColor : undefined
)

const panels = reactive(new Map<string, string>())

function registerPanel(key: string, id: string) {
  panels.set(key, id)
}

function unregisterPanel(key: string, id: string) {
  if (panels.get(key) === id) panels.delete(key)
}

provide(TabsKey, {
  ...group,
  direction: computed(() => props.direction),
  density: computed(() => props.density),
  alignTabs: computed(() => props.alignTabs),
  grow: computed(() => props.grow),
  color: computed(() => props.color),
  sliderColor: computed(() => props.sliderColor),
  panels,
  registerPanel,
  unregisterPanel
} satisfies TabsContext)

function toCssUnit(value: number | string | undefined): string | undefined {
  if (value == null || value === '') return undefined
  if (typeof value === 'number') return `${value}px`
  const trimmed = value.trim()
  if (!trimmed) return undefined
  return /^-?\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed
}

const rootStyle = computed<Record<string, string> | undefined>(() => {
  const style: Record<string, string> = {}
  const height = toCssUnit(props.height)
  if (height) style['--vt-tabs-height'] = height
  if (props.color && !semanticColor.value && isCssColor(props.color)) {
    style['--vt-tabs-accent-color'] = props.color
  }
  if (props.sliderColor && !semanticSliderColor.value && isCssColor(props.sliderColor)) {
    style['--vt-tabs-slider-color'] = props.sliderColor
  }
  return Object.keys(style).length ? style : undefined
})

/* ---------- 溢出箭头与滚动 ---------- */

const rootEl = ref<HTMLElement | null>(null)
const containerEl = ref<HTMLElement | null>(null)
const contentEl = ref<HTMLElement | null>(null)

const isOverflowing = ref(false)
const scrollOffset = ref(0)
const containerSize = ref(0)
const contentSize = ref(0)
const isMobile = ref(false)

const MOBILE_BREAKPOINT = 1280

const prevIcon = computed(() => {
  if (!isHorizontal.value) return 'tabler-chevron-up'
  return isRtl.value ? 'tabler-chevron-right' : 'tabler-chevron-left'
})
const nextIcon = computed(() => {
  if (!isHorizontal.value) return 'tabler-chevron-down'
  return isRtl.value ? 'tabler-chevron-left' : 'tabler-chevron-right'
})

const normalizedShowArrows = computed(() => {
  if (props.showArrows === true) return 'always'
  if (props.showArrows === false) return 'never'
  return props.showArrows
})

const hasAffixes = computed(() => {
  const scrolled = scrollOffset.value > 0
  switch (normalizedShowArrows.value) {
    case 'always':
      return true
    case 'desktop':
      return !isMobile.value
    case 'mobile':
      return isMobile.value || isOverflowing.value || scrolled
    case 'never':
      return false
    default:
      return !isMobile.value && (isOverflowing.value || scrolled)
  }
})

const hasPrev = computed(() => scrollOffset.value > 1)

const hasNext = computed(() => {
  const scrollSize = Math.max(contentSize.value, containerSize.value)
  return scrollSize - containerSize.value - scrollOffset.value > 1
})

function measure() {
  const container = containerEl.value
  if (!container) return
  const horizontal = isHorizontal.value
  containerSize.value = horizontal ? container.offsetWidth : container.offsetHeight
  contentSize.value = horizontal ? container.scrollWidth : container.scrollHeight
  isOverflowing.value = containerSize.value + 1 < contentSize.value
}

function updateMobile() {
  if (typeof window === 'undefined') return
  isMobile.value = window.innerWidth < MOBILE_BREAKPOINT
}

function handleResize() {
  measure()
  updateMobile()
}

function onScroll(event: Event) {
  const target = event.target as HTMLElement
  scrollOffset.value = Math.abs(isHorizontal.value ? target.scrollLeft : target.scrollTop)
}

function scrollByPage(direction: -1 | 1) {
  const container = containerEl.value
  if (!container) return
  const horizontal = isHorizontal.value
  const rtlSign = horizontal && isRtl.value ? -1 : 1
  const step = Math.max(containerSize.value, 0) * direction * rtlSign
  if (horizontal) {
    if (typeof container.scrollBy === 'function') {
      container.scrollBy({ left: step, behavior: 'smooth' })
    } else {
      container.scrollLeft += step
    }
  } else if (typeof container.scrollBy === 'function') {
    container.scrollBy({ top: step, behavior: 'smooth' })
  } else {
    container.scrollTop += step
  }
}

/* ---------- 键盘与 roving tabindex ---------- */

function tabElements(): HTMLElement[] {
  const content = contentEl.value
  if (!content) return []
  return Array.from(content.querySelectorAll<HTMLElement>('[data-vt-part="tab"]')).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true'
  )
}

function moveFocus(target: HTMLElement | undefined) {
  if (!target) return
  const id = target.dataset.vtTabId
  if (id) group.select(id, true)
  target.focus()
}

function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  const tabs = tabElements()
  if (!tabs.length) return

  const current = tabs.indexOf(event.target as HTMLElement)
  const anchor =
    current >= 0
      ? current
      : tabs.findIndex((el) => el.dataset.vtTabId && group.isSelected(el.dataset.vtTabId))

  let nextIndex: number | undefined
  if (event.key === 'Home') {
    nextIndex = 0
  } else if (event.key === 'End') {
    nextIndex = tabs.length - 1
  } else if (isHorizontal.value) {
    if (event.key === 'ArrowRight') {
      nextIndex = anchor < 0 ? 0 : (anchor + (isRtl.value ? -1 : 1) + tabs.length) % tabs.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = anchor < 0 ? 0 : (anchor + (isRtl.value ? 1 : -1) + tabs.length) % tabs.length
    }
  } else if (event.key === 'ArrowDown') {
    nextIndex = anchor < 0 ? 0 : (anchor + 1) % tabs.length
  } else if (event.key === 'ArrowUp') {
    nextIndex = anchor < 0 ? 0 : (anchor - 1 + tabs.length) % tabs.length
  }

  if (nextIndex === undefined) return
  event.preventDefault()
  moveFocus(tabs[nextIndex])
}

/* ---------- centerActive 滚动 ---------- */

function scrollActiveIntoView() {
  if (!props.centerActive) return
  const content = contentEl.value
  if (!content) return
  const active = content.querySelector<HTMLElement>('[data-vt-part="tab"][data-state="active"]')
  if (active && typeof active.scrollIntoView === 'function') {
    active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }
}

watch(
  () => group.selectedIds.value,
  () => {
    if (props.centerActive) nextTick(scrollActiveIntoView)
  }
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
})
</script>

<template>
  <div
    ref="rootEl"
    v-bind="$attrs"
    class="vt-tabs"
    role="tablist"
    :aria-orientation="direction"
    data-vt-part="tabs"
    :data-direction="direction"
    :data-density="density"
    :data-align-tabs="alignTabs"
    :data-grow="grow ? '' : undefined"
    :data-color="semanticColor"
    :data-slider-color="semanticSliderColor"
    :data-show-arrows="normalizedShowArrows"
    :data-has-affixes="hasAffixes ? '' : undefined"
    :data-overflowing="isOverflowing ? '' : undefined"
    :data-center-active="centerActive ? '' : undefined"
    :style="rootStyle"
  >
    <button
      v-if="hasAffixes"
      type="button"
      data-vt-part="tabs-prev"
      :data-disabled="!hasPrev ? '' : undefined"
      :disabled="!hasPrev"
      aria-label="上一个标签"
      @click="hasPrev && scrollByPage(-1)"
    >
      <VtIcon :icon="prevIcon" />
    </button>

    <div
      ref="containerEl"
      data-vt-part="tabs-container"
      class="vt-tabs__container"
      @scroll="onScroll"
    >
      <div
        ref="contentEl"
        data-vt-part="tabs-content"
        class="vt-tabs__content"
        @keydown="onKeydown"
      >
        <slot />
      </div>
    </div>

    <button
      v-if="hasAffixes"
      type="button"
      data-vt-part="tabs-next"
      :data-disabled="!hasNext ? '' : undefined"
      :disabled="!hasNext"
      aria-label="下一个标签"
      @click="hasNext && scrollByPage(1)"
    >
      <VtIcon :icon="nextIcon" />
    </button>
  </div>
</template>
