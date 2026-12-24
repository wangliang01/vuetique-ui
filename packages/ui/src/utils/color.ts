/**
 * 颜色工具：为任意不透明 CSS 背景色选择黑 / 白前景色。
 *
 * 算法与 Vuetify getForeground 一致（APCA 对比度 + Vuetify 的阈值规则），
 * 颜色解析覆盖 `#hex`、`rgb()` / `rgba()` 与 `hsl()` / `hsla()`；
 * 其余格式（命名色、`var(--*)`）或带透明度的颜色返回 undefined，
 * 由调用方沿用当前文字色。
 */

interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

const HEX = /^#([0-9a-f]{3,8})$/i
const RGB =
  /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
const HSL =
  /^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[, ]\s*([\d.]+)%\s*[, ]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i

function parseAlpha(raw: string | undefined): number {
  if (raw === undefined) return 1
  return Math.min(1, raw.endsWith('%') ? parseFloat(raw) / 100 : parseFloat(raw))
}

function hslToRgb(hue: number, saturation: number, lightness: number): [number, number, number] {
  const h = (((hue % 360) + 360) % 360) / 360
  const s = Math.min(100, Math.max(0, saturation)) / 100
  const l = Math.min(100, Math.max(0, lightness)) / 100
  if (s === 0) return [l * 255, l * 255, l * 255]
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const channel = (t: number) => {
    let value = t
    if (value < 0) value += 1
    if (value > 1) value -= 1
    if (value < 1 / 6) return p + (q - p) * 6 * value
    if (value < 1 / 2) return q
    if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6
    return p
  }
  return [channel(h + 1 / 3) * 255, channel(h) * 255, channel(h - 1 / 3) * 255]
}

export function parseColor(value: string): Rgba | undefined {
  const input = value.trim()
  const hex = HEX.exec(input)
  if (hex) {
    const raw = hex[1]
    if (![3, 4, 6, 8].includes(raw.length)) return undefined
    const pairs = raw.length <= 4 ? raw.split('').map((ch) => ch + ch) : (raw.match(/../g) ?? [])
    const [r, g, b, alpha] = pairs.map((pair) => parseInt(pair, 16))
    return alpha === undefined ? { r, g, b, a: 1 } : { r, g, b, a: alpha / 255 }
  }
  const rgb = RGB.exec(input)
  if (rgb) {
    if ([rgb[1], rgb[2], rgb[3]].some((channel) => Number(channel) > 255)) return undefined
    return {
      r: Number(rgb[1]),
      g: Number(rgb[2]),
      b: Number(rgb[3]),
      a: parseAlpha(rgb[4])
    }
  }
  const hsl = HSL.exec(input)
  if (hsl) {
    const [r, g, b] = hslToRgb(Number(hsl[1]), Number(hsl[2]), Number(hsl[3]))
    return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a: parseAlpha(hsl[4]) }
  }
  return undefined
}

/* ---------- APCA（移植自 Vuetify lib/util/color/APCA.mjs，参数保持一致） ---------- */
const mainTRC = 2.4
const Rco = 0.2126729
const Gco = 0.7151522
const Bco = 0.072175
const normBG = 0.55
const normTXT = 0.58
const revTXT = 0.57
const revBG = 0.62
const blkThrs = 0.03
const blkClmp = 1.45
const deltaYmin = 0.0005
const scaleBoW = 1.25
const scaleWoB = 1.25
const loConThresh = 0.078
const loConFactor = 12.82051282051282
const loConOffset = 0.06
const loClip = 0.001

function apcaContrast(text: Rgba, background: Rgba): number {
  const Rtxt = (text.r / 255) ** mainTRC
  const Gtxt = (text.g / 255) ** mainTRC
  const Btxt = (text.b / 255) ** mainTRC
  const Rbg = (background.r / 255) ** mainTRC
  const Gbg = (background.g / 255) ** mainTRC
  const Bbg = (background.b / 255) ** mainTRC

  let Ytxt = Rtxt * Rco + Gtxt * Gco + Btxt * Bco
  let Ybg = Rbg * Rco + Gbg * Gco + Bbg * Bco

  if (Ytxt <= blkThrs) Ytxt += (blkThrs - Ytxt) ** blkClmp
  if (Ybg <= blkThrs) Ybg += (blkThrs - Ybg) ** blkClmp

  if (Math.abs(Ybg - Ytxt) < deltaYmin) return 0

  let outputContrast: number
  if (Ybg > Ytxt) {
    const sapc = (Ybg ** normBG - Ytxt ** normTXT) * scaleBoW
    outputContrast =
      sapc < loClip
        ? 0
        : sapc < loConThresh
          ? sapc - sapc * loConFactor * loConOffset
          : sapc - loConOffset
  } else {
    const sapc = (Ybg ** revBG - Ytxt ** revTXT) * scaleWoB
    outputContrast =
      sapc > -loClip
        ? 0
        : sapc > -loConThresh
          ? sapc - sapc * loConFactor * loConOffset
          : sapc + loConOffset
  }
  return outputContrast * 100
}

/** 为不透明背景选择黑 / 白前景；透明或无法解析时返回 undefined（沿用当前文字色） */
export function getForeground(color: string): '#000000' | '#ffffff' | undefined {
  const background = parseColor(color)
  if (!background || background.a < 1) return undefined
  const black = { r: 0, g: 0, b: 0, a: 1 }
  const white = { r: 255, g: 255, b: 255, a: 1 }
  const blackContrast = Math.abs(apcaContrast(black, background))
  const whiteContrast = Math.abs(apcaContrast(white, background))
  return whiteContrast > Math.min(blackContrast, 50) ? '#ffffff' : '#000000'
}
