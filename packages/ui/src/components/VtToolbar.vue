<script setup lang="ts">
/**
 * VtToolbar —— 工具栏容器（对齐 Vuetify VToolbar 的常用子集）。
 *
 * 覆盖 管理后台模板里的实际用法：color（语义色走 data-color 令牌映射，任意 CSS 颜色
 * 走内联背景 + getForeground 前景）、flat、elevation（0–24）、density
 * （default / comfortable / compact，按下密度扣减内容高度：comfortable -8px、
 * compact -16px）、height（默认 64）、border，以及 prepend / title（属性或插槽）/
 * default / append 插槽。样式见 styles/layout.css。
 */
import { computed, useSlots, type CSSProperties } from 'vue'
import VtToolbarTitle from './VtToolbarTitle.vue'
import { getForeground } from '../utils/color'

type ToolbarDensity = 'default' | 'comfortable' | 'compact'

const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error'
] as const

defineOptions({ name: 'VtToolbar', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 去掉阴影（与 Vuetify VToolbar 一致） */
    flat?: boolean
    /** 阴影档位 0–24；未传时为 0，flat 时始终为 0 */
    elevation?: number | string
    /** 行高密度，默认 default（comfortable -8px / compact -16px） */
    density?: ToolbarDensity
    /** 语义色（primary / secondary / success / info / warning / danger / error）或任意 CSS 颜色 */
    color?: string
    /** 工具栏高度，默认 64（数字按 px，其他字符串按 CSS 长度） */
    height?: number | string
    /** 边框：true / 空字符串为 thin，数字按 px，其余真值字符串按 thin */
    border?: boolean | number | string
    /** 标题文本（渲染为 VtToolbarTitle，#title 插槽优先） */
    title?: string | number
    /** 根元素标签，默认 header（与 Vuetify VToolbar 一致） */
    tag?: string
  }>(),
  {
    flat: false,
    elevation: undefined,
    density: 'default',
    height: 64,
    border: undefined,
    title: undefined,
    tag: 'header'
  }
)

const slots = useSlots()

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

function parseElevation(value: number | string | null | undefined): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const level = Number(value)
  return Number.isInteger(level) && level >= 0 && level <= 24 ? level : undefined
}

/** 与 Vuetify convertToUnit 一致：数字 / 数字字符串按 px，其他字符串原样输出 */
function convertToUnit(value: number | string | undefined): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  if (!Number.isFinite(num)) return undefined
  return `${num}px`
}

const semanticColor = computed<string | undefined>(() =>
  props.color && (SEMANTIC_COLORS as readonly string[]).includes(props.color)
    ? props.color
    : undefined
)

/** 非语义色：任意 CSS 颜色作背景，不透明色按 getForeground 选黑 / 白前景 */
const colorStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color
  if (!color || semanticColor.value || !isCssColor(color)) return undefined
  const foreground = getForeground(color)
  return foreground ? { backgroundColor: color, color: foreground } : { backgroundColor: color }
})

/** flat 恒为 0；否则取显式 elevation（0–24），未传为 0（Vuetify 普通工具栏默认无阴影） */
const resolvedElevation = computed(() => {
  if (props.flat) return 0
  return parseElevation(props.elevation) ?? 0
})

/** 与 Vuetify VToolbar 一致：内容高度 = height - density 扣减 */
const contentHeight = computed(() => {
  const raw = props.height
  if (raw === undefined || raw === null || raw === '') return undefined
  const delta = props.density === 'comfortable' ? 8 : props.density === 'compact' ? 16 : 0
  const numeric = Number(raw)
  if (!Number.isFinite(numeric)) {
    const unit = convertToUnit(raw)
    if (!unit) return undefined
    return delta ? `calc(${unit} - ${delta}px)` : unit
  }
  return `${Math.max(0, numeric - delta)}px`
})

const hasBorder = computed(() => {
  const border = props.border
  if (border === undefined || border === null || border === false) return false
  if (border === true) return true
  if (typeof border === 'number') return border > 0
  if (typeof border === 'string') return border.trim() === '' || border.trim() !== '0'
  return false
})

const borderWidth = computed<string | undefined>(() => {
  if (!hasBorder.value) return undefined
  const border = props.border
  if (border === true || border === '') return 'thin'
  if (border === 'thin' || border === 'medium' || border === 'thick') return border
  const numeric = Number(border)
  return Number.isFinite(numeric) && numeric > 0 ? `${numeric}px` : 'thin'
})

/** 显式 elevation / border 走 CSS 变量；非语义 color 合并内联样式 */
const rootStyle = computed<CSSProperties>(() => {
  const styles: CSSProperties = {
    '--vt-toolbar-elevation':
      resolvedElevation.value > 0 ? `var(--vt-elevation-${resolvedElevation.value})` : 'none'
  }
  if (borderWidth.value) styles['--vt-toolbar-border-width'] = borderWidth.value
  if (colorStyle.value) Object.assign(styles, colorStyle.value)
  return styles
})

const contentStyle = computed<CSSProperties | undefined>(() =>
  contentHeight.value ? { height: contentHeight.value } : undefined
)

const hasTitle = computed(
  () =>
    Boolean(slots.title) ||
    (props.title !== undefined && props.title !== null && props.title !== '')
)
</script>

<template>
  <component
    :is="props.tag"
    class="vt-toolbar"
    data-vt-part="toolbar"
    :data-density="props.density"
    :data-color="semanticColor"
    :data-elevation="resolvedElevation"
    :data-flat="props.flat ? '' : undefined"
    :data-border="hasBorder ? '' : undefined"
    :style="rootStyle"
    v-bind="$attrs"
  >
    <div class="vt-toolbar__content" data-vt-part="toolbar-content" :style="contentStyle">
      <div v-if="$slots.prepend" class="vt-toolbar__prepend" data-vt-part="toolbar-prepend">
        <slot name="prepend" />
      </div>
      <VtToolbarTitle v-if="hasTitle" :text="props.title">
        <template v-if="$slots.title" #text><slot name="title" /></template>
      </VtToolbarTitle>
      <slot />
      <div v-if="$slots.append" class="vt-toolbar__append" data-vt-part="toolbar-append">
        <slot name="append" />
      </div>
    </div>
  </component>
</template>
