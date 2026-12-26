import type { CSSProperties } from 'vue'
import { getForeground } from './color'

const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const

export function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

/**
 * 为选择器类组件生成强调色相关的 CSS 变量（默认皮肤靠它们着色）：
 * `--vt-<prefix>-accent` / `-accent-hover` / `-accent-soft` / `-on-accent`。
 *
 * - 语义色：映射到 `--vt-color-<name>` 系列令牌（`error` → `danger`，`default` → `primary`）
 * - 任意 CSS 颜色：用 color-mix 派生 hover / soft，前景用 getForeground（APCA）选黑或白
 * - primary 或无法识别的值返回 undefined，交给样式表里的默认令牌
 */
export function buildAccentStyle(
  prefix: string,
  color: string | undefined
): CSSProperties | undefined {
  const raw = (color ?? '').trim() || 'primary'
  const semantic = raw === 'error' ? 'danger' : raw === 'default' ? 'primary' : raw
  if ((SEMANTIC_COLORS as readonly string[]).includes(semantic)) {
    if (semantic === 'primary') return undefined
    return {
      [`--vt-${prefix}-accent`]: `var(--vt-color-${semantic})`,
      [`--vt-${prefix}-accent-hover`]: `var(--vt-color-${semantic}-hover)`,
      [`--vt-${prefix}-accent-soft`]: `var(--vt-color-${semantic}-soft)`,
      [`--vt-${prefix}-on-accent`]: `var(--vt-color-on-${semantic})`
    } as CSSProperties
  }
  if (!isCssColor(raw)) return undefined
  const darkened = `color-mix(in srgb, ${raw} 88%, #000)`
  return {
    [`--vt-${prefix}-accent`]: raw,
    [`--vt-${prefix}-accent-hover`]: darkened,
    [`--vt-${prefix}-accent-soft`]: `color-mix(in srgb, ${raw} 16%, transparent)`,
    [`--vt-${prefix}-on-accent`]: getForeground(raw) ?? 'var(--vt-color-on-surface)'
  } as CSSProperties
}
