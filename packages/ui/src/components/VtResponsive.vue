<script setup lang="ts">
/**
 * VtResponsive —— 响应式内容容器（对齐 Vuetify VResponsive）。
 *
 * 结构：根元素 → `.vt-responsive__sizer`（靠 aspect-ratio 的 padding-bottom 撑起占位）
 * → additional 插槽（绝对定位层，VtImg 用它渲染图片）→ `.vt-responsive__content`（默认插槽）。
 * 尺寸 props 与 aspect-ratio 换算照 Vuetify：数字补 px、其余单位原样，内容层可用负边距
 * 与 sizer 重叠（`margin-inline-start: -100%`）。
 */
import { computed, type CSSProperties } from 'vue'

defineOptions({ name: 'VtResponsive', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 宽高比（宽 / 高）：如 16 / 9 传 1.7777，1 为正方形；写入 sizer 的 padding-bottom */
    aspectRatio?: number | string
    /** 附加到内容层的类名 */
    contentClass?: string
    /** 行内弹性容器（display: inline-flex; flex: 0 0 auto） */
    inline?: boolean
    /** 显式宽高与限制：数字按 px 处理，字符串原样（px / % / rem / auto…） */
    width?: number | string
    height?: number | string
    maxWidth?: number | string
    maxHeight?: number | string
    minWidth?: number | string
    minHeight?: number | string
    /** 渲染的标签名，默认 div（Vuetify VResponsive 无 tag，本库按惯例提供） */
    tag?: string
  }>(),
  { inline: false, tag: 'div' }
)

/** 与 Vuetify convertToUnit 一致：空值不输出，数字或纯数字字符串补 px，其余原样 */
function convertToUnit(value: number | string | undefined): string | undefined {
  if (value == null || value === '') return undefined
  const num = Number(value)
  return Number.isNaN(num) ? String(value) : `${num}px`
}

const dimensionStyles = computed<CSSProperties | undefined>(() => {
  const styles: CSSProperties = {}
  const height = convertToUnit(props.height)
  const maxHeight = convertToUnit(props.maxHeight)
  const maxWidth = convertToUnit(props.maxWidth)
  const minHeight = convertToUnit(props.minHeight)
  const minWidth = convertToUnit(props.minWidth)
  const width = convertToUnit(props.width)
  if (height != null) styles.height = height
  if (maxHeight != null) styles.maxHeight = maxHeight
  if (maxWidth != null) styles.maxWidth = maxWidth
  if (minHeight != null) styles.minHeight = minHeight
  if (minWidth != null) styles.minWidth = minWidth
  if (width != null) styles.width = width
  return Object.keys(styles).length > 0 ? styles : undefined
})

/** 与 Vuetify useAspectStyles 一致：padding-bottom = 100 / ratio % */
const aspectStyles = computed<CSSProperties | undefined>(() => {
  const ratio = Number(props.aspectRatio)
  return ratio ? { paddingBottom: `${(1 / ratio) * 100}%` } : undefined
})
</script>

<template>
  <component
    :is="tag"
    class="vt-responsive"
    data-vt-part="responsive"
    :data-inline="inline ? '' : undefined"
    :style="dimensionStyles"
    v-bind="$attrs"
  >
    <div class="vt-responsive__sizer" :style="aspectStyles" />
    <slot name="additional" />
    <div v-if="$slots.default" class="vt-responsive__content" :class="contentClass">
      <slot />
    </div>
  </component>
</template>
