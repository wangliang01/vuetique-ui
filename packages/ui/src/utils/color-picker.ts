/**
 * 颜色选择器数学工具：RGB / HSL / HSV(HSVA) 互转、hex 规范化与 CSS 输出。
 *
 * 解析复用 ./color 的 parseColor（覆盖 hex / rgb() / rgba() / hsl() / hsla()），
 * 亮度对比前景复用 ./color 的 getForeground（APCA）；转换公式对齐 Vuetify lib/util/colorUtils.mjs。
 */

import { parseColor } from './color'

export type ColorMode = 'rgb' | 'hsl' | 'hex'

export interface Rgb {
  r: number
  g: number
  b: number
}

export interface Rgba extends Rgb {
  a: number
}

/** HSL：h 为 0–360，s / l 为 0–1（与 Vuetify HSVtoHSL / HSLtoHSV 一致） */
export interface Hsl {
  h: number
  s: number
  l: number
}

/** HSV：h 为 0–360，s / v 为 0–1 */
export interface Hsv {
  h: number
  s: number
  v: number
}

export interface Hsva extends Hsv {
  a: number
}

export const COLOR_MODES: readonly ColorMode[] = ['hex', 'rgb', 'hsl']

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360
}

function toHexChannel(value: number): string {
  return clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0').toUpperCase()
}

/** RGB(A) → 大写 hex；仅当 alpha < 1 时输出 8 位 `#RRGGBBAA` */
export function rgbToHex(rgb: Rgb, alpha = 1): string {
  const base = `#${toHexChannel(rgb.r)}${toHexChannel(rgb.g)}${toHexChannel(rgb.b)}`
  return alpha < 1 ? `${base}${toHexChannel(alpha * 255)}` : base
}

export function rgbToCss(rgb: Rgb, alpha?: number): string {
  if (alpha === undefined || alpha >= 1) return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(alpha.toFixed(3))})`
}

/** 任意 parseColor 支持的 CSS 颜色 → 大写规范化 hex；无法解析返回 undefined */
export function normalizeColor(value: string): string | undefined {
  const rgba = parseColor(value)
  if (!rgba) return undefined
  return rgbToHex(rgba, rgba.a)
}

/** RGBA → HSVA（公式对齐 Vuetify RGBtoHSV） */
export function rgbToHsv(rgba: Rgb & { a?: number }): Hsva {
  const r = clamp(rgba.r, 0, 255) / 255
  const g = clamp(rgba.g, 0, 255) / 255
  const b = clamp(rgba.b, 0, 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  if (max !== min) {
    if (max === r) h = 60 * ((g - b) / (max - min))
    else if (max === g) h = 60 * (2 + (b - r) / (max - min))
    else h = 60 * (4 + (r - g) / (max - min))
  }
  const s = max === 0 ? 0 : (max - min) / max
  return { h: normalizeHue(h), s, v: max, a: rgba.a ?? 1 }
}

/** HSV → RGB（0–255 整数，公式对齐 Vuetify HSVtoRGB） */
export function hsvToRgb(hsv: Hsv): Rgb {
  const { h, s, v } = hsv
  const channel = (n: number): number => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0)
  }
  return {
    r: Math.round(channel(5) * 255),
    g: Math.round(channel(3) * 255),
    b: Math.round(channel(1) * 255)
  }
}

export function hsvaToHex(hsva: Hsva): string {
  return rgbToHex(hsvToRgb(hsva), hsva.a)
}

export function hsvaToCss(hsva: Hsva): string {
  return rgbToCss(hsvToRgb(hsva), hsva.a)
}

/** HSV → HSL（公式对齐 Vuetify HSVtoHSL） */
export function hsvToHsl(hsv: Hsv): Hsl {
  const l = hsv.v - (hsv.v * hsv.s) / 2
  const s = l === 0 || l === 1 ? 0 : (hsv.v - l) / Math.min(l, 1 - l)
  return { h: normalizeHue(hsv.h), s, l }
}

/** HSL → HSVA（公式对齐 Vuetify HSLtoHSV） */
export function hslToHsv(hsl: Hsl & { a?: number }): Hsva {
  const { h, s, l } = hsl
  const v = l + s * Math.min(l, 1 - l)
  const sprime = v === 0 ? 0 : 2 - (2 * l) / v
  return { h: normalizeHue(h), s: sprime, v, a: hsl.a ?? 1 }
}

export function rgbToHsl(rgb: Rgb): Hsl {
  return hsvToHsl(rgbToHsv(rgb))
}

export function hslToRgb(hsl: Hsl): Rgb {
  return hsvToRgb(hslToHsv(hsl))
}

/** CSS 颜色字符串 → HSVA；无法解析时回退到 fallback（默认黑色） */
export function parseColorToHsva(value: string | undefined, fallback?: Hsva): Hsva {
  const rgba = value ? parseColor(value) : undefined
  if (rgba) return rgbToHsv(rgba)
  return fallback ?? { h: 0, s: 0, v: 0, a: 1 }
}
