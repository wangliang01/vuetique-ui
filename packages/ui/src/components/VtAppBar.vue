<script setup lang="ts">
/**
 * VtAppBar —— 顶栏（对齐 Vuetify VAppBar 的常用子集，只做容器与样式）。
 *
 * 覆盖 管理后台模板里的实际用法：flat / elevation（默认 2）、density、
 * location（top / bottom）、color、height（默认 64）、border、order（CSS order）、
 * absolute（相对父容器定位）、floating（inline-flex），以及 prepend / title
 * （属性或插槽）/ default / append 插槽。不实现 Vuetify 的 scrollBehavior /
 * v-model 折叠滚动逻辑。样式见 styles/layout.css。
 */
import { computed, useAttrs, useSlots, type CSSProperties } from 'vue'
import VtAppBarTitle from './VtAppBarTitle.vue'
import { getForeground } from '../utils/color'

type AppBarDensity = 'default' | 'comfortable' | 'compact'
type AppBarLocation = 'top' | 'bottom'

const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error'
] as const

defineOptions({ name: 'VtAppBar', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 去掉阴影（默认 false） */
    flat?: boolean
    /** 阴影档位 0–24；未传时默认 2，flat 时恒为 0 */
    elevation?: number | string
    /** 行高密度，默认 default（comfortable -8px / compact -16px） */
    density?: AppBarDensity
    /** 停靠位置：top（默认）或 bottom */
    location?: AppBarLocation
    /** 语义色（primary / secondary / success / info / warning / danger / error）或任意 CSS 颜色 */
    color?: string
    /** 顶栏高度，默认 64（数字按 px，其他字符串按 CSS 长度） */
    height?: number | string
    /** 边框：true / 空字符串为 thin，数字按 px，其余真值字符串按 thin */
    border?: boolean | number | string
    /** 同容器内的 CSS order，默认 0 */
    order?: number | string
    /** 相对父容器定位（position: absolute）而非 fixed */
    absolute?: boolean
    /** 行内弹性宽度（display: inline-flex，对齐 Vuetify floating） */
    floating?: boolean
    /** 标题文本（渲染为 VtAppBarTitle，#title 插槽优先） */
    title?: string | number
    /** 根元素标签，默认 header */
    tag?: string
  }>(),
  {
    flat: false,
    elevation: undefined,
    density: 'default',
    location: 'top',
    color: undefined,
    height: 64,
    border: undefined,
    order: undefined,
    absolute: false,
    floating: false,
    title: undefined,
    tag: 'header'
  }
)

const attrs = useAttrs()
const slots = useSlots()

const role = computed(() => (typeof attrs.role === 'string' && attrs.role) || 'banner')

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

/** flat 恒为 0；否则显式 elevation（0–24），未传默认 2（对齐 Vuetify VAppBar 默认阴影） */
const resolvedElevation = computed(() => {
  if (props.flat) return 0
  return parseElevation(props.elevation) ?? 2
})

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

/** elevation / border / order 走内联样式；非语义 color 合并背景与前景 */
const rootStyle = computed<CSSProperties>(() => {
  const styles: CSSProperties = {
    '--vt-toolbar-elevation':
      resolvedElevation.value > 0 ? `var(--vt-elevation-${resolvedElevation.value})` : 'none'
  }
  if (borderWidth.value) styles['--vt-toolbar-border-width'] = borderWidth.value
  const order = props.order
  if (order !== undefined && order !== null && order !== '' && Number(order) !== 0) {
    styles.order = String(order)
  }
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
    class="vt-app-bar vt-toolbar"
    data-vt-part="app-bar"
    :role="role"
    :data-location="props.location"
    :data-density="props.density"
    :data-color="semanticColor"
    :data-elevation="resolvedElevation"
    :data-order="props.order"
    :data-flat="props.flat ? '' : undefined"
    :data-absolute="props.absolute ? '' : undefined"
    :data-floating="props.floating ? '' : undefined"
    :data-border="hasBorder ? '' : undefined"
    :style="rootStyle"
    v-bind="$attrs"
  >
    <div class="vt-toolbar__content" data-vt-part="app-bar-content" :style="contentStyle">
      <div v-if="$slots.prepend" class="vt-toolbar__prepend" data-vt-part="app-bar-prepend">
        <slot name="prepend" />
      </div>
      <VtAppBarTitle v-if="hasTitle" :text="props.title">
        <template v-if="$slots.title" #text><slot name="title" /></template>
      </VtAppBarTitle>
      <slot />
      <div v-if="$slots.append" class="vt-toolbar__append" data-vt-part="app-bar-append">
        <slot name="append" />
      </div>
    </div>
  </component>
</template>
