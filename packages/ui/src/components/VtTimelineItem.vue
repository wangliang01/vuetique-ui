<script setup lang="ts">
/**
 * VtTimelineItem —— 时间线条目（对齐 Vuetify 3.6.13 VTimelineItem 的常用子集）。
 *
 * 覆盖 管理后台模板用法：size（x-small / small / default / large / x-large 或自定义 CSS 尺寸）、
 * dotColor、fillDot、hideDot、hideOpposite、icon、iconColor、elevation、lineInset；
 * 未传的属性优先从父级 VtTimeline 的默认值继承（对齐 Vuetify provideDefaults）。
 * 插槽：#icon 替换圆点内容（默认按 icon 渲染 VtIcon），#opposite 渲染对侧内容（compact 密度不渲染）。
 *
 * 结构与 Vuetify 一致：根 display: contents，body / divider / opposite 成为时间线 CSS grid 的
 * 直接网格项；divider 由 before、dot、after 三段真实元素组成（data-vt-part 钩子），
 * 填充态与尺寸由 data-* 选择器驱动，样式见 styles/timeline.css。
 */
import { computed, inject, type CSSProperties } from 'vue'
import VtIcon from './VtIcon.vue'
import {
  isTimelineCssColor,
  isTimelineSemanticColor,
  TIMELINE_DOT_SIZES,
  timelineContextKey,
  timelineUnit,
  type TimelineDensity,
  type TimelineSize
} from './timelineContext'

defineOptions({ name: 'VtTimelineItem', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 行高密度；不传继承 VtTimeline（默认 default） */
    density?: TimelineDensity
    /** 圆点颜色：语义色名或任意 CSS 颜色；不传继承 VtTimeline */
    dotColor?: string
    /** 填充圆点（inner dot 铺满外圈）；不传继承 VtTimeline，默认 false */
    fillDot?: boolean
    /** 隐藏圆点（保留连线）；默认 false */
    hideDot?: boolean
    /** 隐藏 opposite 插槽内容（保留对侧网格占位）；不传继承 VtTimeline */
    hideOpposite?: boolean
    /** 圆点图标（Iconify 名称，经 VtIcon 渲染）；#icon 插槽优先 */
    icon?: string
    /** 图标颜色：语义色名或任意 CSS 颜色；不传继承 VtTimeline */
    iconColor?: string
    /** 连线与圆点中心的间距：数字 / 数字字符串按 px；不传继承 VtTimeline（默认 0） */
    lineInset?: number | string
    /** 圆点阴影档位 0–24，默认 0 */
    elevation?: number | string
    /** 圆点尺寸：档位名或自定义 CSS 长度 / 数字（px）；不传继承 VtTimeline（默认 default） */
    size?: TimelineSize
  }>(),
  {
    density: undefined,
    dotColor: undefined,
    fillDot: undefined,
    hideDot: false,
    hideOpposite: undefined,
    icon: undefined,
    iconColor: undefined,
    lineInset: undefined,
    elevation: undefined,
    size: undefined
  }
)

const timeline = inject(timelineContextKey, undefined)

const effectiveDensity = computed<TimelineDensity>(
  () => props.density ?? timeline?.density.value ?? 'default'
)
const effectiveDotColor = computed(
  () => (props.dotColor ?? timeline?.dotColor.value)?.trim() || undefined
)
const effectiveFillDot = computed(() => props.fillDot ?? timeline?.fillDot.value ?? false)
const effectiveHideOpposite = computed(
  () => props.hideOpposite ?? timeline?.hideOpposite.value ?? false
)
const effectiveIconColor = computed(
  () => (props.iconColor ?? timeline?.iconColor.value)?.trim() || undefined
)
const effectiveLineInset = computed(() => props.lineInset ?? timeline?.lineInset.value ?? 0)
const effectiveSize = computed<TimelineSize>(() => props.size ?? timeline?.size.value ?? 'default')
const resolvedIcon = computed(() => props.icon?.trim() || undefined)

const sizeKeyword = computed<keyof typeof TIMELINE_DOT_SIZES | undefined>(() => {
  const size = effectiveSize.value
  if (typeof size === 'string' && Object.prototype.hasOwnProperty.call(TIMELINE_DOT_SIZES, size)) {
    return size as keyof typeof TIMELINE_DOT_SIZES
  }
  return undefined
})

/** 圆点尺寸：档位名按 Vuetify 像素表，自定义值按 convertToUnit */
const dotSizeCss = computed(() => {
  const keyword = sizeKeyword.value
  if (keyword) return `${TIMELINE_DOT_SIZES[keyword]}px`
  return timelineUnit(effectiveSize.value) ?? `${TIMELINE_DOT_SIZES.default}px`
})

/** 对齐 Vuetify VTimelineItem：lineInset 有值时从圆点半径起算，否则 0 */
const lineInsetCss = computed(() => {
  const inset = effectiveLineInset.value
  if (!inset) return '0px'
  const unit = timelineUnit(inset)
  return unit ? `calc(var(--vt-timeline-dot-size) / 2 + ${unit})` : '0px'
})

const semanticDotColor = computed(() =>
  isTimelineSemanticColor(effectiveDotColor.value) ? effectiveDotColor.value : undefined
)

const innerDotStyle = computed<CSSProperties | undefined>(() => {
  const color = effectiveDotColor.value
  if (!color || semanticDotColor.value || !isTimelineCssColor(color)) return undefined
  return { '--vt-timeline-dot-color': color }
})

function parseElevation(value: number | string | undefined): number {
  if (value === undefined || value === null || value === '') return 0
  const level = Number(value)
  return Number.isInteger(level) && level >= 0 && level <= 24 ? level : 0
}

const resolvedElevation = computed(() => parseElevation(props.elevation))

const dotStyle = computed<CSSProperties | undefined>(() => {
  const style: CSSProperties = {}
  if (!sizeKeyword.value) {
    style.width = dotSizeCss.value
    style.height = dotSizeCss.value
  }
  if (resolvedElevation.value > 0) {
    style['--vt-timeline-dot-elevation'] = `var(--vt-elevation-${resolvedElevation.value})`
  }
  return Object.keys(style).length > 0 ? style : undefined
})

const itemStyle = computed<CSSProperties>(() => ({
  '--vt-timeline-dot-size': dotSizeCss.value,
  '--vt-timeline-line-inset': lineInsetCss.value
}))
</script>

<template>
  <div v-bind="$attrs" class="vt-timeline-item" data-vt-part="timeline-item" :style="itemStyle">
    <div class="vt-timeline-item__body" data-vt-part="timeline-item-body">
      <slot />
    </div>
    <div
      class="vt-timeline-divider"
      data-vt-part="timeline-divider"
      :data-fill-dot="effectiveFillDot ? 'true' : undefined"
    >
      <div
        class="vt-timeline-divider__before"
        data-vt-part="timeline-divider-before"
        aria-hidden="true"
      />
      <div
        v-if="!hideDot"
        class="vt-timeline-divider__dot"
        data-vt-part="timeline-divider-dot"
        :data-size="sizeKeyword"
        :data-elevation="resolvedElevation > 0 ? String(resolvedElevation) : undefined"
        :style="dotStyle"
      >
        <div
          class="vt-timeline-divider__inner-dot"
          data-vt-part="timeline-divider-inner-dot"
          :data-color="semanticDotColor"
          :style="innerDotStyle"
        >
          <slot name="icon">
            <VtIcon
              v-if="resolvedIcon"
              :icon="resolvedIcon"
              :color="effectiveIconColor"
              :size="effectiveSize"
            />
          </slot>
        </div>
      </div>
      <div
        class="vt-timeline-divider__after"
        data-vt-part="timeline-divider-after"
        aria-hidden="true"
      />
    </div>
    <div
      v-if="effectiveDensity !== 'compact'"
      class="vt-timeline-item__opposite"
      data-vt-part="timeline-item-opposite"
    >
      <slot v-if="!effectiveHideOpposite" name="opposite" />
    </div>
  </div>
</template>
