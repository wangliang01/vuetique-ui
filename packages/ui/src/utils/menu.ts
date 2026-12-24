/**
 * VtMenu 的 Vuetify 词汇转换工具：
 *   location → Floating UI placement（照搬 Vuetify parseAnchor 的语义，LTR）
 *   offset   → Floating UI offset（number / "12px" / "12px 8px" / [mainAxis, crossAxis]）
 *   width 等 → CSS 长度（对齐 Vuetify convertToUnit）
 */
import type { MenuPlacement } from '../components/types'

const BLOCK = ['top', 'bottom']

function toPhysical(value: string): string {
  if (value === 'start') return 'left'
  if (value === 'end') return 'right'
  return value
}

function toFloatingAlign(value: string): 'start' | 'center' | 'end' {
  if (value === 'left' || value === 'start' || value === 'top') return 'start'
  if (value === 'right' || value === 'end' || value === 'bottom') return 'end'
  return 'center'
}

/** 'bottom' → 'bottom-start'；'bottom end' → 'bottom-end'；'start' → 'left-start' */
export function parseMenuLocation(location: string): MenuPlacement {
  const [rawSide = 'bottom', rawAlign] = location.trim().split(/\s+/)
  let side = toPhysical(rawSide)
  if (side === 'center') return 'bottom'
  const align = toPhysical(
    rawAlign ??
      (BLOCK.includes(side) ? 'start' : side === 'left' || side === 'right' ? 'top' : 'center')
  )
  const floatingAlign = toFloatingAlign(align)
  return (floatingAlign === 'center' ? side : `${side}-${floatingAlign}`) as MenuPlacement
}

export function parseMenuOffset(
  offset: number | string | [number | string, number | string] | undefined
): number | [number, number] {
  if (offset == null) return 0
  if (Array.isArray(offset)) {
    return [parseFloat(String(offset[0])) || 0, parseFloat(String(offset[1])) || 0]
  }
  if (typeof offset === 'string') {
    const parts = offset
      .trim()
      .split(/\s+/)
      .map((part) => parseFloat(part) || 0)
    return [parts[0] ?? 0, parts[1] ?? 0]
  }
  return offset
}

/** 数字 / 数字串 → px；带单位的字符串原样返回；空值 / 非有限数返回 undefined */
export function toCssUnit(value: number | string | undefined): string | undefined {
  if (value == null || value === '') return undefined
  const num = Number(value)
  if (Number.isNaN(num)) return String(value)
  if (!Number.isFinite(num)) return undefined
  return `${num}px`
}
