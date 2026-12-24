/**
 * 主题派生：把一个主色种子展开成亮 / 暗两套品牌令牌。
 * 只用色彩空间数学（sRGB ↔ OKLCH）与 WCAG 对比度目标，不碰 DOM，服务端也可调用。
 * 规则与目标值说明见 docs/guide/theming.md。
 */

export interface ThemePalette {
  /** 主色：实心按钮背景、浅色表面上的强调文字 */
  primary: string
  hover: string
  active: string
  soft: string
  /** 写在 primary 之上的文字色 */
  onPrimary: string
  focusRing: string
}

export interface DerivedTheme {
  light: ThemePalette
  dark: ThemePalette
}

/* ---------- 派生目标（与文档里的规则表一一对应） ---------- */

/** 亮色 primary 与白色的对比度：白字写在其上满足 WCAG AA（4.5:1）并留余量 */
const LIGHT_PRIMARY_CONTRAST = 5.5
/** 亮色 hover：提亮到仍满足 AA 的上限 */
const LIGHT_HOVER_CONTRAST = 4.55
/** 亮色 active：压暗到接近 AAA（7:1） */
const LIGHT_ACTIVE_CONTRAST = 7.6
/** 亮色 soft：近白浅色调的感知明度，以及相对主色彩度的比例 */
const LIGHT_SOFT_L = 0.975
const LIGHT_SOFT_CHROMA_RATIO = 0.16

/** 暗色 primary 的 OKLCH 感知明度 */
const DARK_PRIMARY_L = 0.785
/** 暗色 hover / active 相对 primary 的明度偏移。
 * active 压暗 0.04 后仍能在 默认主题暗色表面 #2F3349 上保持 WCAG AA（≥ 4.5:1）。 */
const DARK_HOVER_DELTA_L = 0.07
const DARK_ACTIVE_DELTA_L = -0.04
/** 暗色 on-primary（同色相深色）与 primary 的对比度：满足 AAA */
const DARK_ON_PRIMARY_CONTRAST = 7.8
/** 暗色 soft：主色以该不透明度叠在深色表面上 */
const DARK_SOFT_ALPHA = 0.14

type Rgb = [number, number, number]

function parseHexColor(input: string): Rgb | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim())
  if (!match) return null
  const hex = match[1].length === 3 ? [...match[1]].map((c) => c + c).join('') : match[1]
  return [
    parseInt(hex.slice(0, 2), 16) / 255,
    parseInt(hex.slice(2, 4), 16) / 255,
    parseInt(hex.slice(4, 6), 16) / 255
  ]
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
const channel255 = (linear: number) => Math.round(Math.min(1, Math.max(0, toGamma(linear))) * 255)

/** sRGB(0..1) → OKLCH（L 0..1、C、H 角度 0..360） */
function rgbToOklch([r, g, b]: Rgb): { L: number; C: number; H: number } {
  const lr = toLinear(r)
  const lg = toLinear(g)
  const lb = toLinear(b)
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const H = Math.atan2(bb, a) * (180 / Math.PI)
  return { L, C: Math.hypot(a, bb), H: H < 0 ? H + 360 : H }
}

/** OKLCH → 线性 sRGB（可能超出 0..1，由调用方裁剪或判定） */
function oklchToLinearRgb(L: number, C: number, H: number): Rgb {
  const rad = (H * Math.PI) / 180
  const a = C * Math.cos(rad)
  const b = C * Math.sin(rad)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ]
}

const inSrgbGamut = (rgb: number[]) => rgb.every((c) => c >= -1e-4 && c <= 1 + 1e-4)

/** 给定明度与色相，sRGB 色域内允许的最大彩度（二分求边界） */
function maxChroma(L: number, H: number): number {
  let lo = 0
  let hi = 0.5
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2
    if (inSrgbGamut(oklchToLinearRgb(L, mid, H))) lo = mid
    else hi = mid
  }
  return lo
}

function relativeLuminance(L: number, C: number, H: number): number {
  const [r, g, b] = oklchToLinearRgb(L, C, H)
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  return 0.2126 * clamp(r) + 0.7152 * clamp(g) + 0.0722 * clamp(b)
}

const contrastWith = (lumA: number, lumB: number) =>
  (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05)

/**
 * 在给定色相与彩度规则下二分寻找满足对比度目标的明度。
 * brighter=true：目标色比参照亮（对比度随明度增大）；false：目标色比参照暗。
 */
function findByContrast(
  targetContrast: number,
  referenceLum: number,
  H: number,
  chromaOf: (L: number) => number,
  brighter: boolean
): number {
  let lo = 0.01
  let hi = 0.995
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    const contrast = contrastWith(relativeLuminance(mid, chromaOf(mid), H), referenceLum)
    if (brighter ? contrast < targetContrast : contrast > targetContrast) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

function oklchToHex(L: number, C: number, H: number): string {
  return (
    '#' +
    oklchToLinearRgb(L, C, H)
      .map((c) => channel255(c).toString(16).padStart(2, '0'))
      .join('')
  )
}

function oklchToRgb255(L: number, C: number, H: number): Rgb {
  return oklchToLinearRgb(L, C, H).map(channel255) as Rgb
}

/** 校验并规范化主题色输入（去首尾空白）；无效返回 null。支持 #rgb 与 #rrggbb */
export function normalizeThemeColor(color: string): string | null {
  if (typeof color !== 'string') return null
  const trimmed = color.trim()
  return parseHexColor(trimmed) ? trimmed : null
}

/**
 * 由主色种子派生亮 / 暗两套品牌令牌；输入非法返回 null。
 *
 * 种子只取「色相 + 彩度比例」：彩度比例 = 种子彩度 ÷ 种子明度下的色域上限，
 * 再乘到各目标明度的色域上限上。这样亮 / 暗各档保持同一鲜艳度，过饱和输入也不会溢出 sRGB。
 */
export function deriveTheme(color: string): DerivedTheme | null {
  const rgb = parseHexColor(color)
  if (!rgb) return null

  const seed = rgbToOklch(rgb)
  const seedMaxChroma = maxChroma(seed.L, seed.H)
  const chromaRatio = seedMaxChroma > 1e-4 ? Math.min(1, seed.C / seedMaxChroma) : 0
  const chromaOf = (L: number) => chromaRatio * maxChroma(L, seed.H)
  const hexAt = (L: number) => oklchToHex(L, chromaOf(L), seed.H)

  // 亮色：以「与白色的对比度」定明度
  const lightPrimaryL = findByContrast(LIGHT_PRIMARY_CONTRAST, 1, seed.H, chromaOf, false)
  const lightHoverL = findByContrast(LIGHT_HOVER_CONTRAST, 1, seed.H, chromaOf, false)
  const lightActiveL = findByContrast(LIGHT_ACTIVE_CONTRAST, 1, seed.H, chromaOf, false)
  const lightHover = hexAt(lightHoverL)

  // 暗色：固定感知明度，hover 提亮、active 压暗
  const darkPrimaryL = DARK_PRIMARY_L
  const darkPrimaryC = chromaOf(darkPrimaryL)
  const darkPrimaryRgb = oklchToRgb255(darkPrimaryL, darkPrimaryC, seed.H)
  const darkOnPrimaryL = findByContrast(
    DARK_ON_PRIMARY_CONTRAST,
    relativeLuminance(darkPrimaryL, darkPrimaryC, seed.H),
    seed.H,
    chromaOf,
    false
  )

  return {
    light: {
      primary: hexAt(lightPrimaryL),
      hover: lightHover,
      active: hexAt(lightActiveL),
      soft: oklchToHex(LIGHT_SOFT_L, chromaOf(lightPrimaryL) * LIGHT_SOFT_CHROMA_RATIO, seed.H),
      onPrimary: '#ffffff',
      focusRing: lightHover
    },
    dark: {
      primary: hexAt(darkPrimaryL),
      hover: hexAt(darkPrimaryL + DARK_HOVER_DELTA_L),
      active: hexAt(darkPrimaryL + DARK_ACTIVE_DELTA_L),
      soft: `rgb(${darkPrimaryRgb.join(' ')} / ${DARK_SOFT_ALPHA})`,
      onPrimary: hexAt(darkOnPrimaryL),
      focusRing: hexAt(darkPrimaryL)
    }
  }
}
