<script setup lang="ts">
/**
 * RowRoot —— 无头栅格行（0 行视觉 CSS）
 *
 * 输出 data-vt-part="row" 与 data-no-gutters / data-dense /
 * data-align / data-justify / data-align-content，布局样式在默认皮肤 grid.css。
 */
import Primitive from '../../internal/Primitive.vue'
import type { GridAlign, GridAlignContent, GridJustify } from './types'

defineOptions({ name: 'RowRoot', inheritAttrs: false })

withDefaults(
  defineProps<{
    /** 去掉列间距（行外边距与列内边距归零） */
    noGutters?: boolean
    /** 紧凑间距：gutter 从 24px 变为 8px */
    dense?: boolean
    /** 交叉轴对齐：start / end / center / baseline / stretch（align-items） */
    align?: GridAlign
    /** 主轴对齐：start / end / center / space-between / space-around / space-evenly */
    justify?: GridJustify
    /** 多行对齐（align-content） */
    alignContent?: GridAlignContent
    /** 渲染的标签名，默认 div */
    as?: string
  }>(),
  { noGutters: false, dense: false, as: 'div' }
)
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    data-vt-part="row"
    :data-no-gutters="noGutters ? '' : undefined"
    :data-dense="dense ? '' : undefined"
    :data-align="align || undefined"
    :data-justify="justify || undefined"
    :data-align-content="alignContent || undefined"
  >
    <slot />
  </Primitive>
</template>
