/**
 * VtTimeline / VtTimelineItem 共享上下文与工具。
 *
 * 对齐 Vuetify 3.6.13 VTimeline：父级 VtTimeline 把可下传的默认值
 *（density / dotColor / fillDot / hideOpposite / iconColor / lineColor / lineInset / size）
 * 通过 provide 交给 VtTimelineItem，条目显式传参时优先。
 */
import type { InjectionKey, Ref } from 'vue'

export type TimelineSide = 'start' | 'end'
export type TimelineAlign = 'start' | 'center'
export type TimelineDirection = 'vertical' | 'horizontal'
export type TimelineDensity = 'default' | 'comfortable' | 'compact'
export type TimelineTruncateLine = 'start' | 'end' | 'both'
export type TimelineJustify = 'auto' | 'center'
export type TimelineSize =
  'x-small' | 'small' | 'default' | 'large' | 'x-large' | (string & {}) | number

/** 对齐 Vuetify $timeline-dot-border-sizes 与编译后的 VTimeline.css 尺寸 */
export const TIMELINE_DOT_SIZES = {
  'x-small': 18,
  small: 26,
  default: 34,
  large: 42,
  'x-large': 50
} as const

/** 对齐 Vuetify isCssColor：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
export function isTimelineCssColor(value: string | undefined): value is string {
  return Boolean(value && /^(#|var\(--|(rgb|hsl)a?\()/.test(value))
}

export const TIMELINE_SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error'
] as const

/** 语义色名（error 与 Vuetify / 默认主题的 danger 共用 --vt-color-danger） */
export function isTimelineSemanticColor(value: string | undefined): value is string {
  return Boolean(value && (TIMELINE_SEMANTIC_COLORS as readonly string[]).includes(value))
}

/** 对齐 Vuetify convertToUnit：数字与数字字符串按 px，其他字符串原样输出 */
export function timelineUnit(value: number | string | null | undefined): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const numeric = Number(value)
  return Number.isFinite(numeric) ? `${numeric}px` : String(value)
}

export interface TimelineDefaults {
  density: Ref<TimelineDensity | undefined>
  dotColor: Ref<string | undefined>
  fillDot: Ref<boolean | undefined>
  hideOpposite: Ref<boolean | undefined>
  iconColor: Ref<string | undefined>
  lineColor: Ref<string | undefined>
  lineInset: Ref<number | string | undefined>
  size: Ref<TimelineSize | undefined>
}

export const timelineContextKey: InjectionKey<TimelineDefaults> = Symbol('vt-timeline')
