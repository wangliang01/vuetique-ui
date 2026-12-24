<script setup lang="ts">
/**
 * VtTable —— 简单表格容器（对齐 Vuetify VTable）。
 *
 * 默认插槽写原生的 caption / thead / tbody / tr / th / td，组件负责：
 *   - 外层 .vt-table 根元素与 .vt-table__wrapper 滚动包裹层（table 宽度 100%）
 *   - density（default / comfortable / compact）行高、fixed-header / fixed-footer、
 *     hover、striped 样式钩子
 *   - height 写到包裹层；theme 输出 data-vt-theme，交给 tokens.css 的亮 / 暗主题块
 * 另有 top / bottom / wrapper 三个插槽，行为与 Vuetify 一致：
 *   有默认插槽时渲染内置包裹层与 table，wrapper 插槽被忽略；没有默认插槽时只渲染 wrapper 插槽。
 */
import { computed, type CSSProperties } from 'vue'
import type { TableDensity } from './types'

defineOptions({ name: 'VtTable', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 行高密度：default / comfortable / compact（行高以 默认主题的 50px 为基准） */
    density?: TableDensity
    /** 表头吸顶（配合 height 形成滚动区域） */
    fixedHeader?: boolean
    /** 表尾吸底 */
    fixedFooter?: boolean
    /** 包裹层高度：数字与数字字符串按 px，其余带单位字符串原样使用 */
    height?: number | string
    /** 行悬停叠层 */
    hover?: boolean
    /** 奇数行斑马纹（Vuetify VTable 无此 prop，本题按同一套令牌补充） */
    striped?: boolean
    /** 局部主题：light / dark，输出 data-vt-theme 作用于本表子树 */
    theme?: string
    /** 渲染的标签，默认 div */
    tag?: string
  }>(),
  {
    density: 'default',
    fixedHeader: false,
    fixedFooter: false,
    hover: false,
    striped: false,
    tag: 'div'
  }
)

/** 与 Vuetify convertToUnit 一致：数字与数字字符串补 px，带单位字符串原样保留，空值不输出 */
function convertToUnit(value: number | string | undefined): string | undefined {
  if (value == null || value === '') return undefined
  const numeric = Number(value)
  if (Number.isNaN(numeric)) return String(value)
  if (!Number.isFinite(numeric)) return undefined
  return `${numeric}px`
}

const resolvedHeight = computed(() => convertToUnit(props.height))

const wrapperStyle = computed<CSSProperties | undefined>(() =>
  resolvedHeight.value ? { height: resolvedHeight.value } : undefined
)
</script>

<template>
  <component
    :is="tag"
    v-bind="$attrs"
    class="vt-table"
    data-vt-part="table"
    :data-density="density"
    :data-fixed-height="resolvedHeight ? '' : undefined"
    :data-fixed-header="fixedHeader ? '' : undefined"
    :data-fixed-footer="fixedFooter ? '' : undefined"
    :data-hover="hover ? '' : undefined"
    :data-striped="striped ? '' : undefined"
    :data-has-top="$slots.top ? '' : undefined"
    :data-has-bottom="$slots.bottom ? '' : undefined"
    :data-vt-theme="theme || undefined"
  >
    <slot name="top" />
    <div
      v-if="$slots.default"
      class="vt-table__wrapper"
      data-vt-part="table-wrapper"
      :style="wrapperStyle"
    >
      <table>
        <slot />
      </table>
    </div>
    <slot v-else name="wrapper" />
    <slot name="bottom" />
  </component>
</template>
