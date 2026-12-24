<script setup lang="ts">
/**
 * VtTimeline —— 时间线容器（对齐 Vuetify 3.6.13 VTimeline 的常用子集）。
 *
 * 覆盖 管理后台模板用法：side（start / end）、align（start / center）、
 * direction（vertical / horizontal）、density（default / comfortable / compact；
 * 非 default 且未指定 side 时对齐 Vuetify 默认落到 side="end"）、justify（auto / center）、
 * truncateLine（start / end / both）、lineThickness、lineInset、lineColor、
 * 以及下传给 VtTimelineItem 的默认值（dotColor / fillDot / hideOpposite / iconColor / lineInset / size）。
 * reverse 为本库扩展：镜像布局（翻转 side 与交替方向），不改变 DOM 顺序。
 *
 * 根节点输出 data-vt-part="timeline" 与 data-direction / data-align / data-justify /
 * data-density / data-side / data-truncate-line / data-reverse 等钩子，布局全部由
 * styles/timeline.css 按 data-* 选择器完成；CSS grid 中条目是 display: contents，
 * 连线由条目内的 before / dot / after 三段组成（不使用伪元素，便于控制填充圆点与圆点尺寸）。
 */
import { computed, provide, toRef, type CSSProperties } from 'vue'
import {
  isTimelineCssColor,
  isTimelineSemanticColor,
  timelineContextKey,
  timelineUnit,
  type TimelineAlign,
  type TimelineDefaults,
  type TimelineDensity,
  type TimelineDirection,
  type TimelineJustify,
  type TimelineSide,
  type TimelineSize,
  type TimelineTruncateLine
} from './timelineContext'

defineOptions({ name: 'VtTimeline', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 内容相对连线的位置（start / end）；未指定且 density 非 default 时对齐 Vuetify 取 end */
    side?: TimelineSide
    /** 连线对齐：center 居中贯穿，start 从顶部 / 起始端开始 */
    align?: TimelineAlign
    /** 时间线方向 */
    direction?: TimelineDirection
    /** 行高密度，默认 default（Vuetify 默认值；默认主题未覆盖） */
    density?: TimelineDensity
    /** 网格主轴分配：auto 自动，center 居中 50% / 50% */
    justify?: TimelineJustify
    /** 截断连线：start 隐藏首条之前、end 隐藏末条之后、both 两端都截断 */
    truncateLine?: TimelineTruncateLine
    /** 连线粗细：数字 / 数字字符串按 px，其他 CSS 长度原样 */
    lineThickness?: number | string
    /** 连线与圆点中心的间距（7px 等）：从条目根继承，数字 / 数字字符串按 px */
    lineInset?: number | string
    /** 连线颜色：语义色名或任意 CSS 颜色 */
    lineColor?: string
    /** 下传给条目的圆点默认颜色 */
    dotColor?: string
    /** 下传给条目：填充整个圆点（inner dot 铺满） */
    fillDot?: boolean
    /** 下传给条目：隐藏 opposite 插槽内容 */
    hideOpposite?: boolean
    /** 下传给条目的图标默认颜色 */
    iconColor?: string
    /** 下传给条目的圆点尺寸默认值 */
    size?: TimelineSize
    /** 本库扩展：镜像布局（翻转 side 与奇偶交替方向），不改变 DOM 顺序 */
    reverse?: boolean
    /** 根标签名，默认 div */
    tag?: string
  }>(),
  {
    side: undefined,
    align: 'center',
    direction: 'vertical',
    density: 'default',
    justify: 'auto',
    truncateLine: undefined,
    lineThickness: 1.5,
    lineInset: 0,
    lineColor: undefined,
    dotColor: undefined,
    fillDot: undefined,
    hideOpposite: undefined,
    iconColor: undefined,
    size: 'default',
    reverse: false,
    tag: 'div'
  }
)

const semanticLineColor = computed(() =>
  isTimelineSemanticColor(props.lineColor) ? props.lineColor : undefined
)

/**
 * 对齐 Vuetify：未传 side 时 density 非 default 取 'end'；
 * reverse 时镜像 side（start ↔ end；density 非 default 的默认 end 镜像为 start）。
 */
const resolvedSide = computed<TimelineSide | undefined>(() => {
  const base: TimelineSide | undefined =
    props.side ?? (props.density !== 'default' ? 'end' : undefined)
  if (!base) return undefined
  if (!props.reverse) return base
  return base === 'end' ? 'start' : 'end'
})

const rootStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {
    '--vt-timeline-line-thickness': timelineUnit(props.lineThickness) ?? '1.5px'
  }
  if (props.lineColor && !semanticLineColor.value && isTimelineCssColor(props.lineColor)) {
    style['--vt-timeline-line-color'] = props.lineColor
  }
  return style
})

const defaults: TimelineDefaults = {
  density: toRef(props, 'density'),
  dotColor: toRef(props, 'dotColor'),
  fillDot: toRef(props, 'fillDot'),
  hideOpposite: toRef(props, 'hideOpposite'),
  iconColor: toRef(props, 'iconColor'),
  lineColor: toRef(props, 'lineColor'),
  lineInset: toRef(props, 'lineInset'),
  size: toRef(props, 'size')
}

provide(timelineContextKey, defaults)
</script>

<template>
  <component
    :is="tag"
    v-bind="$attrs"
    class="vt-timeline"
    data-vt-part="timeline"
    :data-direction="direction"
    :data-align="align"
    :data-justify="justify"
    :data-density="density"
    :data-side="resolvedSide"
    :data-truncate-line="truncateLine"
    :data-reverse="reverse ? 'true' : undefined"
    :data-line-color="semanticLineColor"
    :style="rootStyle"
  >
    <slot />
  </component>
</template>
