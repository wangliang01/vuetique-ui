<script setup lang="ts">
/**
 * VtCol —— 默认皮肤的栅格列（无头 ColRoot + .vt-col 类名）。
 *
 * props 与 Vuetify VCol 对齐：cols、sm/md/lg/xl、offset*、order*、alignSelf、tag。
 * 列宽、偏移、排序与对齐样式见 styles/grid.css（12 列 + 600/960/1280/1920 断点）。
 */
import {
  ColRoot,
  type GridAlignSelf,
  type GridOffset,
  type GridOrder,
  type GridSpan
} from '@vuetique/core'

defineOptions({ name: 'VtCol', inheritAttrs: false })

withDefaults(
  defineProps<{
    /** 基础列宽（< 600px 生效）：1–12 / 'auto' / 等宽（true） */
    cols?: GridSpan
    /** ≥600px 起的列宽 */
    sm?: GridSpan
    /** ≥960px 起的列宽 */
    md?: GridSpan
    /** ≥1280px 起的列宽 */
    lg?: GridSpan
    /** ≥1920px 起的列宽 */
    xl?: GridSpan
    /** 左侧偏移列数（0–11） */
    offset?: GridOffset
    offsetSm?: GridOffset
    offsetMd?: GridOffset
    offsetLg?: GridOffset
    offsetXl?: GridOffset
    /** 排序：0–12 / 'first' / 'last' */
    order?: GridOrder
    orderSm?: GridOrder
    orderMd?: GridOrder
    orderLg?: GridOrder
    orderXl?: GridOrder
    /** 交叉轴自身对齐 */
    alignSelf?: GridAlignSelf
    /** 渲染的标签名，默认 div */
    tag?: string
  }>(),
  { tag: 'div' }
)
</script>

<template>
  <ColRoot
    v-bind="$attrs"
    :as="tag"
    :cols="cols"
    :sm="sm"
    :md="md"
    :lg="lg"
    :xl="xl"
    :offset="offset"
    :offset-sm="offsetSm"
    :offset-md="offsetMd"
    :offset-lg="offsetLg"
    :offset-xl="offsetXl"
    :order="order"
    :order-sm="orderSm"
    :order-md="orderMd"
    :order-lg="orderLg"
    :order-xl="orderXl"
    :align-self="alignSelf"
    class="vt-col"
  >
    <slot />
  </ColRoot>
</template>
