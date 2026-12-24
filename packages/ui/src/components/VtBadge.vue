<script setup lang="ts">
/**
 * VtBadge —— 徽标（对齐 Vuetify VBadge 的常用子集 + 默认主题默认外观）。
 *
 * 结构与 Vuetify 一致：根 .vt-badge → .vt-badge__wrapper（包裹默认插槽内容）→
 * .vt-badge__badge（绝对定位在角落，或 inline 时回到行内）。
 *   - content / icon / badge 插槽提供徽标内容；dot 只显示 8px 圆点
 *   - color 默认 primary（默认主题默认值），语义色走 --vt-color-* 令牌，
 *     自定义 CSS 颜色写内联背景并按 getForeground 选黑 / 白前景
 *   - location 默认 'top end'，offsetX / offsetY 与 offset 数组按 Vuetify useLocation 计算偏移
 *   - bordered 用 surface 色描边；inline 时忽略 location / offset
 *
 * 样式见 styles/badge.css。
 */
import { computed, useAttrs, type CSSProperties } from 'vue'
import VtIcon from './VtIcon.vue'
import { getForeground } from '../utils/color'

defineOptions({ name: 'VtBadge', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 徽标内容：文本或数字（数字 0 也会显示） */
    content?: number | string
    /** 语义色（primary / secondary / success / info / warning / danger / error）或任意 CSS 颜色；默认 primary（默认主题默认值） */
    color?: string
    /** 圆点徽标：隐藏内容，只显示圆点 */
    dot?: boolean
    /** 行内模式：徽标跟随内容排列，忽略 location / offset */
    inline?: boolean
    /** 位置锚点：side + align（如 'top end' / 'bottom right' / 'start center'）；默认 'top end' */
    location?: string
    /** 偏移量便捷写法 [x, y]，分别对应 offsetX / offsetY；显式 offsetX / offsetY 优先 */
    offset?: [number | string, number | string]
    /** 水平偏移（px）：数字或数字字符串，叠加在基准偏移上 */
    offsetX?: number | string
    /** 垂直偏移（px）：数字或数字字符串，叠加在基准偏移上 */
    offsetY?: number | string
    /** 给徽标加一圈 surface 色描边 */
    bordered?: boolean
    /** 徽标图标（Iconify 图标名，经 VtIcon 渲染）；优先于 content */
    icon?: string
  }>(),
  {
    color: 'primary',
    dot: false,
    inline: false,
    location: 'top end',
    offset: undefined,
    offsetX: undefined,
    offsetY: undefined,
    bordered: false,
    icon: undefined
  }
)

type AnchorSide = 'top' | 'bottom' | 'left' | 'right' | 'center'

const OPPOSITE: Record<AnchorSide, AnchorSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
  center: 'center'
}

const CROSS_AXIS: Record<Exclude<AnchorSide, 'center'>, 'left' | 'top'> = {
  top: 'left',
  bottom: 'left',
  left: 'top',
  right: 'top'
}

const CROSS_TRANSFORM: Record<AnchorSide, string> = {
  top: 'translateX(-50%)',
  bottom: 'translateX(-50%)',
  left: 'translateY(-50%)',
  right: 'translateY(-50%)',
  center: 'translate(-50%, -50%)'
}

const VALID_SIDES = new Set<string>(['top', 'bottom', 'left', 'right', 'center'])

/** 与 Vuetify toPhysical 一致（LTR）：start → left，end → right */
function toPhysical(value: string): string {
  if (value === 'start') return 'left'
  if (value === 'end') return 'right'
  return value
}

/** 与 Vuetify parseAnchor + useLocation 一致：单轴写法补 center，两段写法取 side / align */
function parseAnchor(location: string): { side: AnchorSide; align: AnchorSide } {
  const [rawSide = 'top', rawAlign] = location.trim().split(/\s+/)
  const side = toPhysical(rawSide)
  const align = toPhysical(rawAlign ?? 'center')
  return {
    side: (VALID_SIDES.has(side) ? side : 'center') as AnchorSide,
    align: (VALID_SIDES.has(align) ? align : 'center') as AnchorSide
  }
}

function toOffsetNumber(value: number | string | undefined): number {
  if (value === undefined || value === '') return 0
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : 0
}

/** 显式 offsetX / offsetY 优先于 offset 数组 */
const resolvedOffsetX = computed(() => props.offsetX ?? props.offset?.[0])
const resolvedOffsetY = computed(() => props.offsetY ?? props.offset?.[1])

/** Vuetify 基准偏移：dot 8px，其余 12px；top / bottom 叠加 offsetY，left / right 叠加 offsetX */
function getOffset(side: AnchorSide): number {
  const base = props.dot ? 8 : 12
  if (side === 'top' || side === 'bottom') return base + toOffsetNumber(resolvedOffsetY.value)
  if (side === 'left' || side === 'right') return base + toOffsetNumber(resolvedOffsetX.value)
  return 0
}

const locationStyle = computed<CSSProperties>(() => {
  if (props.inline || !props.location) return {}
  const { side, align } = parseAnchor(props.location)
  const styles: Record<string, string> = {}
  if (side !== 'center') {
    styles[OPPOSITE[side]] = `calc(100% - ${getOffset(side)}px)`
  }
  if (align !== 'center') {
    styles[OPPOSITE[align]] = `calc(100% - ${getOffset(align)}px)`
  } else {
    if (side === 'center') {
      styles.top = '50%'
      styles.left = '50%'
    } else {
      styles[CROSS_AXIS[side]] = '50%'
    }
    styles.transform = CROSS_TRANSFORM[side]
  }
  return styles as CSSProperties
})

const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error'
] as const

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

const semanticColor = computed<string | undefined>(() =>
  props.color && (SEMANTIC_COLORS as readonly string[]).includes(props.color)
    ? props.color
    : undefined
)

/** 自定义 CSS 颜色作为背景，不透明背景按 getForeground 选黑 / 白前景；语义色交给 CSS 令牌映射 */
const colorStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color
  if (!color || semanticColor.value || !isCssColor(color)) return undefined
  const foreground = getForeground(color)
  return foreground ? { backgroundColor: color, color: foreground } : { backgroundColor: color }
})

const badgeStyle = computed<CSSProperties | undefined>(() => {
  const style: CSSProperties = { ...locationStyle.value, ...colorStyle.value }
  return Object.keys(style).length > 0 ? style : undefined
})

/* ---------- 属性分流：与 Vuetify 一致，徽标相关 ARIA 落在 .vt-badge__badge 上 ---------- */
const BADGE_ATTRS = ['aria-atomic', 'aria-label', 'aria-live', 'role', 'title'] as const
const attrs = useAttrs()

const badgeAttrs = computed<Record<string, unknown>>(() => {
  const result: Record<string, unknown> = {}
  for (const key of BADGE_ATTRS) {
    if (attrs[key] !== undefined) result[key] = attrs[key]
  }
  return result
})

const rootAttrs = computed<Record<string, unknown>>(() => {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(attrs)) {
    if (!(BADGE_ATTRS as readonly string[]).includes(key)) result[key] = value
  }
  return result
})

const badgeAria = computed<Record<string, unknown>>(() => ({
  role: 'status',
  'aria-atomic': 'true',
  'aria-live': 'polite',
  'aria-label': 'Badge',
  ...badgeAttrs.value
}))
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="vt-badge"
    data-vt-part="badge"
    :data-color="semanticColor"
    :data-dot="dot ? '' : undefined"
    :data-inline="inline ? '' : undefined"
    :data-bordered="bordered ? '' : undefined"
  >
    <div class="vt-badge__wrapper" data-vt-part="badge-wrapper">
      <slot />
      <span
        v-bind="badgeAria"
        class="vt-badge__badge"
        data-vt-part="badge-indicator"
        :style="badgeStyle"
      >
        <template v-if="!dot">
          <slot v-if="$slots.badge" name="badge" />
          <VtIcon v-else-if="icon" :icon="icon" />
          <template v-else>{{ content }}</template>
        </template>
      </span>
    </div>
  </div>
</template>
