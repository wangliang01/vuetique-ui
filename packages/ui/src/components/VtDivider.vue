<script setup lang="ts">
/**
 * VtDivider —— 分割线（对齐 Vuetify VDivider 的常用子集）。
 *
 * 输出单个 <hr>：默认 role="separator" 与水平 aria-orientation；
 * vertical 时 aria-orientation="vertical"。样式见 styles/divider.css。
 */
import { computed, useAttrs, type CSSProperties } from 'vue'

defineOptions({ name: 'VtDivider', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 垂直分割线（放在 flex 行内） */
    vertical?: boolean
    /** 内缩：水平线左侧缩进 72px；垂直线上下各 8px */
    inset?: boolean
    /** 线长：数字 / 数字字符串按 px，其他按 CSS 长度（如 '50%'） */
    length?: number | string
    /** 线宽：数字 / 数字字符串按 px，其他按 CSS 线宽关键字（如 'thin'） */
    thickness?: number | string
    /** 语义色（primary / secondary / success / info / warning / danger）或任意 CSS 颜色 */
    color?: string
  }>(),
  { vertical: false, inset: false }
)

const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

const semanticColor = computed<string | undefined>(() =>
  props.color && (SEMANTIC_COLORS as readonly string[]).includes(props.color)
    ? props.color
    : undefined
)

/** 非语义色：任意 CSS 颜色写内联 color（边框用 currentColor），语义色交给 CSS 令牌映射 */
const colorStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color
  if (!color || semanticColor.value || !isCssColor(color)) return undefined
  return { color }
})

/** 与 Vuetify convertToUnit 一致：数字 → px，非数字字符串原样输出 */
function convertToUnit(value: number | string | undefined): string | undefined {
  if (value == null || value === '') return undefined
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  if (!Number.isFinite(num)) return undefined
  return `${num}px`
}

/** 与 Vuetify 一致：length 写宽 / 高，thickness 写边框宽度；0 与空值不输出 */
const rootStyle = computed<CSSProperties | undefined>(() => {
  const styles: CSSProperties = {}
  if (props.length) {
    const length = convertToUnit(props.length)
    if (length) styles[props.vertical ? 'height' : 'width'] = length
  }
  if (props.thickness) {
    const thickness = convertToUnit(props.thickness)
    if (thickness) styles[props.vertical ? 'borderRightWidth' : 'borderTopWidth'] = thickness
  }
  if (colorStyle.value) Object.assign(styles, colorStyle.value)
  return Object.keys(styles).length > 0 ? styles : undefined
})

const attrs = useAttrs()

/** 与 Vuetify 一致：用户传入的 role 优先；非 separator 的 role 不输出 aria-orientation */
const role = computed(() => (attrs.role as string | undefined) || 'separator')
const ariaOrientation = computed(() => {
  if (attrs.role && attrs.role !== 'separator') return undefined
  return props.vertical ? 'vertical' : 'horizontal'
})
</script>

<template>
  <hr
    class="vt-divider"
    data-vt-part="divider"
    :data-vertical="vertical ? '' : undefined"
    :data-inset="inset ? '' : undefined"
    :data-color="semanticColor"
    :role="role"
    :aria-orientation="ariaOrientation"
    :style="rootStyle"
    v-bind="$attrs"
  />
</template>
