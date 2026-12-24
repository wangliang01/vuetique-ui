<script setup lang="ts">
/**
 * ColRoot —— 无头栅格列（0 行视觉 CSS）
 *
 * 把 Vuetify 风格的列 props（cols、sm/md/lg/xl、offset*、order*、align-self）
 * 归一化为 data-* 属性，由皮肤层按断点媒体查询完成 12 列布局：
 *   cols / sm / md / lg / xl → data-cols / data-sm / data-md / data-lg / data-xl
 *   offset* → data-offset / data-offset-sm / …；order* → data-order / data-order-sm / …
 *   align-self → data-align-self
 * 断点表与列宽 / 偏移 / 排序 / 对齐样式全部在 @vuetique/ui 的 grid.css。
 */
import { computed } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import type { GridAlignSelf, GridOffset, GridOrder, GridSpan } from './types'

defineOptions({ name: 'ColRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 基础列宽（< 600px 生效）：1–12 / 'auto' / 等宽（true 或空字符串） */
    cols?: GridSpan
    /** ≥600px 起的列宽 */
    sm?: GridSpan
    /** ≥960px 起的列宽 */
    md?: GridSpan
    /** ≥1280px 起的列宽 */
    lg?: GridSpan
    /** ≥1920px 起的列宽 */
    xl?: GridSpan
    offset?: GridOffset
    offsetSm?: GridOffset
    offsetMd?: GridOffset
    offsetLg?: GridOffset
    offsetXl?: GridOffset
    order?: GridOrder
    orderSm?: GridOrder
    orderMd?: GridOrder
    orderLg?: GridOrder
    orderXl?: GridOrder
    alignSelf?: GridAlignSelf
    /** 渲染的标签名，默认 div */
    as?: string
  }>(),
  { as: 'div' }
)

function normalizeSpan(value: unknown): string | undefined {
  if (value === undefined || value === null || value === false) return undefined
  // Vuetify 语义：布尔存在（true）或空字符串都表示该断点下等宽伸缩
  if (value === true || value === '') return 'true'
  return String(value)
}

function normalizeStep(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '' || value === false) return undefined
  return String(value)
}

const gridAttrs = computed(() => ({
  'data-cols': normalizeSpan(props.cols),
  'data-sm': normalizeSpan(props.sm),
  'data-md': normalizeSpan(props.md),
  'data-lg': normalizeSpan(props.lg),
  'data-xl': normalizeSpan(props.xl),
  'data-offset': normalizeStep(props.offset),
  'data-offset-sm': normalizeStep(props.offsetSm),
  'data-offset-md': normalizeStep(props.offsetMd),
  'data-offset-lg': normalizeStep(props.offsetLg),
  'data-offset-xl': normalizeStep(props.offsetXl),
  'data-order': normalizeStep(props.order),
  'data-order-sm': normalizeStep(props.orderSm),
  'data-order-md': normalizeStep(props.orderMd),
  'data-order-lg': normalizeStep(props.orderLg),
  'data-order-xl': normalizeStep(props.orderXl),
  'data-align-self': props.alignSelf ?? undefined
}))
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    data-vt-part="col"
    :data-cols="gridAttrs['data-cols']"
    :data-sm="gridAttrs['data-sm']"
    :data-md="gridAttrs['data-md']"
    :data-lg="gridAttrs['data-lg']"
    :data-xl="gridAttrs['data-xl']"
    :data-offset="gridAttrs['data-offset']"
    :data-offset-sm="gridAttrs['data-offset-sm']"
    :data-offset-md="gridAttrs['data-offset-md']"
    :data-offset-lg="gridAttrs['data-offset-lg']"
    :data-offset-xl="gridAttrs['data-offset-xl']"
    :data-order="gridAttrs['data-order']"
    :data-order-sm="gridAttrs['data-order-sm']"
    :data-order-md="gridAttrs['data-order-md']"
    :data-order-lg="gridAttrs['data-order-lg']"
    :data-order-xl="gridAttrs['data-order-xl']"
    :data-align-self="gridAttrs['data-align-self']"
  >
    <slot />
  </Primitive>
</template>
