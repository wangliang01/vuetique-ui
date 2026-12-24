import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/* ---------- 读取 tokens.css，按主题合并色板与语义令牌 ---------- */
const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
const css = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

type TokenMap = Record<string, string>

function extractBlock(selector: RegExp): TokenMap {
  const match = selector.exec(css)
  if (!match) throw new Error(`未找到选择器 ${selector}`)
  const start = css.indexOf('{', match.index)
  const end = css.indexOf('}', start)
  const body = css.slice(start + 1, end)
  const tokens: TokenMap = {}
  for (const [, name, rawValue] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    tokens[name] = rawValue.replace(/\s+/g, ' ').trim()
  }
  return tokens
}

const palette = extractBlock(/^:root\s*\{/m)
const lightBlock = extractBlock(/^:root,\s*\.vt-theme-light,\s*\[data-vt-theme='light'\]\s*\{/m)
const darkBlock = extractBlock(/^\.vt-theme-dark,\s*\[data-vt-theme='dark'\]\s*\{/m)

function theme(themeName: 'light' | 'dark') {
  const vars: TokenMap = { ...palette, ...lightBlock, ...(themeName === 'dark' ? darkBlock : {}) }
  const resolve = (value: string, depth = 0): string => {
    if (depth > 10) return value
    return value.replace(/var\((--[\w-]+)\)/g, (_, name: string) =>
      vars[name] === undefined ? `var(${name})` : resolve(vars[name], depth + 1)
    )
  }
  return (name: string, source: TokenMap = vars) => {
    const value = source[name]
    if (value === undefined) throw new Error(`缺少令牌 ${name}`)
    return resolve(value)
  }
}

/* ---------- WCAG 对比度：测试里独立实现 ---------- */
function luminance(hex: string): number {
  const raw = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(raw.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

const SEMANTIC = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const

describe('默认主题：色板与语义令牌', () => {
  it('原始色板取自 Vuetique 管理后台模板 theme.js', () => {
    const expected: Record<string, string> = {
      '--vt-palette-primary': '#7367f0',
      '--vt-palette-primary-darken-1': '#675dd8',
      '--vt-palette-secondary': '#808390',
      '--vt-palette-secondary-darken-1': '#737682',
      '--vt-palette-success': '#28c76f',
      '--vt-palette-success-darken-1': '#24b364',
      '--vt-palette-info': '#00bad1',
      '--vt-palette-info-darken-1': '#00a7bc',
      '--vt-palette-warning': '#ff9f43',
      '--vt-palette-warning-darken-1': '#e68f3c',
      '--vt-palette-error': '#ff4c51',
      '--vt-palette-error-darken-1': '#e64449',
      '--vt-palette-white': '#ffffff',
      // 亮色灰阶 grey-50~900
      '--vt-palette-light-grey-50': '#fafafa',
      '--vt-palette-light-grey-100': '#f5f5f5',
      '--vt-palette-light-grey-200': '#eeeeee',
      '--vt-palette-light-grey-300': '#e0e0e0',
      '--vt-palette-light-grey-400': '#bdbdbd',
      '--vt-palette-light-grey-500': '#9e9e9e',
      '--vt-palette-light-grey-600': '#757575',
      '--vt-palette-light-grey-700': '#616161',
      '--vt-palette-light-grey-800': '#424242',
      '--vt-palette-light-grey-900': '#212121',
      '--vt-palette-light-grey-light': '#fafafa',
      '--vt-palette-light-background': '#f8f7fa',
      '--vt-palette-light-on-background': '#2f2b3d',
      '--vt-palette-light-surface': '#ffffff',
      '--vt-palette-light-on-surface': '#2f2b3d',
      '--vt-palette-light-border': 'rgb(47 43 61 / 0.12)',
      '--vt-palette-light-table-header': '#eaeaec',
      '--vt-palette-light-track': '#f1f0f2',
      '--vt-palette-light-scrollbar-thumb': '#dbdade',
      // 暗色灰阶与表面
      '--vt-palette-dark-grey-50': '#26293a',
      '--vt-palette-dark-grey-100': '#2f3349',
      '--vt-palette-dark-grey-200': '#26293a',
      '--vt-palette-dark-grey-300': '#4a5072',
      '--vt-palette-dark-grey-400': '#5e6692',
      '--vt-palette-dark-grey-500': '#7983bb',
      '--vt-palette-dark-grey-600': '#aab3de',
      '--vt-palette-dark-grey-700': '#b6bee3',
      '--vt-palette-dark-grey-800': '#cfd3ec',
      '--vt-palette-dark-grey-900': '#e7e9f6',
      '--vt-palette-dark-grey-light': '#353a52',
      '--vt-palette-dark-background': '#25293c',
      '--vt-palette-dark-on-background': '#e1def5',
      '--vt-palette-dark-surface': '#2f3349',
      '--vt-palette-dark-on-surface': '#e1def5',
      '--vt-palette-dark-border': 'rgb(225 222 245 / 0.12)',
      '--vt-palette-dark-table-header': '#535876',
      '--vt-palette-dark-track': '#3a3f57',
      '--vt-palette-dark-scrollbar-thumb': '#4a5072'
    }
    for (const [name, value] of Object.entries(expected)) {
      expect(palette[name], name).toBe(value)
    }
  })

  it('亮色语义令牌与 默认主题色板 一致', () => {
    const t = theme('light')
    const expected: Record<string, string> = {
      '--vt-color-primary': '#7367f0',
      '--vt-color-primary-hover': '#675dd8',
      '--vt-color-primary-active': '#675dd8',
      '--vt-color-primary-soft': 'color-mix(in srgb, #7367f0 16%, transparent)',
      '--vt-color-on-primary': '#ffffff',
      '--vt-color-secondary': '#808390',
      '--vt-color-secondary-hover': '#737682',
      '--vt-color-secondary-active': '#737682',
      '--vt-color-secondary-soft': 'color-mix(in srgb, #808390 16%, transparent)',
      '--vt-color-on-secondary': '#ffffff',
      '--vt-color-success': '#28c76f',
      '--vt-color-success-hover': '#24b364',
      '--vt-color-success-active': '#24b364',
      '--vt-color-success-soft': 'color-mix(in srgb, #28c76f 16%, transparent)',
      '--vt-color-on-success': '#ffffff',
      '--vt-color-info': '#00bad1',
      '--vt-color-info-hover': '#00a7bc',
      '--vt-color-info-active': '#00a7bc',
      '--vt-color-info-soft': 'color-mix(in srgb, #00bad1 16%, transparent)',
      '--vt-color-on-info': '#ffffff',
      '--vt-color-warning': '#ff9f43',
      '--vt-color-warning-hover': '#e68f3c',
      '--vt-color-warning-active': '#e68f3c',
      '--vt-color-warning-soft': 'color-mix(in srgb, #ff9f43 16%, transparent)',
      '--vt-color-on-warning': '#ffffff',
      '--vt-color-danger': '#ff4c51',
      '--vt-color-danger-hover': '#e64449',
      '--vt-color-danger-active': '#e64449',
      '--vt-color-danger-soft': 'color-mix(in srgb, #ff4c51 16%, transparent)',
      '--vt-color-on-danger': '#ffffff',
      // 表面
      '--vt-color-background': '#f8f7fa',
      '--vt-color-on-background': '#2f2b3d',
      '--vt-color-surface': '#ffffff',
      '--vt-color-on-surface': '#2f2b3d',
      '--vt-color-surface-raised': '#ffffff',
      '--vt-color-surface-muted': '#f5f5f5',
      '--vt-color-surface-sunken': '#f8f7fa',
      '--vt-color-fill': '#f1f0f2',
      '--vt-color-fill-hover': '#e0e0e0',
      '--vt-color-knob': '#ffffff',
      // 边框 / 文字 / 反馈
      '--vt-color-border': 'rgb(47 43 61 / 0.12)',
      '--vt-color-border-strong': '#e0e0e0',
      '--vt-color-border-hover': '#bdbdbd',
      '--vt-color-scrollbar-thumb': '#dbdade',
      '--vt-color-text': '#2f2b3d',
      '--vt-color-text-muted': '#616161',
      '--vt-color-text-subtle': '#9e9e9e',
      '--vt-color-text-disabled': '#9e9e9e',
      '--vt-color-text-on-accent': '#ffffff',
      '--vt-color-highlight': '#f5f5f5',
      '--vt-color-focus-ring': '#7367f0',
      // grey 语义阶
      '--vt-color-grey-50': '#fafafa',
      '--vt-color-grey-100': '#f5f5f5',
      '--vt-color-grey-200': '#eeeeee',
      '--vt-color-grey-300': '#e0e0e0',
      '--vt-color-grey-400': '#bdbdbd',
      '--vt-color-grey-500': '#9e9e9e',
      '--vt-color-grey-600': '#757575',
      '--vt-color-grey-700': '#616161',
      '--vt-color-grey-800': '#424242',
      '--vt-color-grey-900': '#212121'
    }
    for (const [name, value] of Object.entries(expected)) {
      expect(t(name), name).toBe(value)
    }
  })

  it('暗色语义令牌与 默认主题色板 一致（品牌色相同，表面 / 灰阶换暗色值）', () => {
    const d = theme('dark')
    const expected: Record<string, string> = {
      '--vt-color-primary': '#7367f0',
      '--vt-color-primary-hover': '#675dd8',
      '--vt-color-on-primary': '#ffffff',
      '--vt-color-secondary': '#808390',
      '--vt-color-success': '#28c76f',
      '--vt-color-info': '#00bad1',
      '--vt-color-warning': '#ff9f43',
      '--vt-color-danger': '#ff4c51',
      '--vt-color-on-danger': '#ffffff',
      '--vt-color-background': '#25293c',
      '--vt-color-on-background': '#e1def5',
      '--vt-color-surface': '#2f3349',
      '--vt-color-on-surface': '#e1def5',
      '--vt-color-surface-raised': '#2f3349',
      '--vt-color-surface-muted': '#353a52',
      '--vt-color-surface-sunken': '#25293c',
      '--vt-color-fill': '#3a3f57',
      '--vt-color-fill-hover': '#5e6692',
      '--vt-color-knob': '#ffffff',
      '--vt-color-border': 'rgb(225 222 245 / 0.12)',
      '--vt-color-border-strong': '#4a5072',
      '--vt-color-border-hover': '#5e6692',
      '--vt-color-scrollbar-thumb': '#4a5072',
      '--vt-color-text': '#e1def5',
      '--vt-color-text-muted': '#aab3de',
      '--vt-color-text-subtle': '#7983bb',
      '--vt-color-text-disabled': '#5e6692',
      '--vt-color-highlight': '#4a5072',
      '--vt-color-focus-ring': '#7367f0',
      '--vt-color-grey-50': '#26293a',
      '--vt-color-grey-100': '#2f3349',
      '--vt-color-grey-200': '#26293a',
      '--vt-color-grey-300': '#4a5072',
      '--vt-color-grey-400': '#5e6692',
      '--vt-color-grey-500': '#7983bb',
      '--vt-color-grey-600': '#aab3de',
      '--vt-color-grey-700': '#b6bee3',
      '--vt-color-grey-800': '#cfd3ec',
      '--vt-color-grey-900': '#e7e9f6'
    }
    for (const [name, value] of Object.entries(expected)) {
      expect(d(name), name).toBe(value)
    }
  })

  it('亮 / 暗两套中，secondary / info / warning / success / danger 都有完整状态；正文与次要文字达到 WCAG AA', () => {
    for (const themeName of ['light', 'dark'] as const) {
      const t = theme(themeName)
      for (const color of SEMANTIC) {
        const base = t(`--vt-color-${color}`)
        const hover = t(`--vt-color-${color}-hover`)
        const active = t(`--vt-color-${color}-active`)
        const soft = t(`--vt-color-${color}-soft`)
        const on = t(`--vt-color-on-${color}`)
        expect(base, `${themeName} ${color}`).toMatch(/^#[0-9a-f]{6}$/)
        expect(hover, `${themeName} ${color} hover`).not.toBe(base)
        expect(active, `${themeName} ${color} active`).toMatch(/^#[0-9a-f]{6}$/)
        // soft 照搬 管理后台模板 tonal 的 activated-opacity 0.16（16% 透明叠底）
        expect(soft, `${themeName} ${color} soft`).toBe(
          `color-mix(in srgb, ${base} 16%, transparent)`
        )
        // 默认主题色板 的 on-* 均为白字；hover = darken-1 压暗，状态可区分。
        // 默认主题采用管理后台风格的常见配色，实心 / tonal 的对比度低于 AA 是还原取舍（ADR-0005），这里只锁定原值。
        expect(on, `${themeName} ${color} on`).toBe('#ffffff')
        expect(luminance(hover), `${themeName} ${color} hover 更暗`).toBeLessThan(luminance(base))
        expect(contrast(base, hover), `${themeName} ${color} 状态差`).toBeGreaterThan(1.05)
      }
      // 正文 / 次要文字在表面与页面底色上都有真实对比度兜底：达到 WCAG AA
      expect(contrast(t('--vt-color-text'), t('--vt-color-surface'))).toBeGreaterThanOrEqual(4.5)
      expect(contrast(t('--vt-color-text'), t('--vt-color-background'))).toBeGreaterThanOrEqual(4.5)
      expect(contrast(t('--vt-color-text-muted'), t('--vt-color-surface'))).toBeGreaterThanOrEqual(
        4.5
      )
      expect(
        contrast(t('--vt-color-text-muted'), t('--vt-color-background'))
      ).toBeGreaterThanOrEqual(4.5)
    }
    // ADR-0005：默认主色 #7367F0 配白字 4.26:1（默认主题原版取舍，AA 只对种子派生主题保留）
    expect(contrast('#ffffff', theme('light')('--vt-color-primary'))).toBeCloseTo(4.26, 1)
  })

  it('亮 / 暗主题块各自声明 color-scheme', () => {
    expect(css).toMatch(
      /\.vt-theme-light,\s*\[data-vt-theme='light'\]\s*\{[^}]*color-scheme:\s*light;/
    )
    expect(css).toMatch(
      /\.vt-theme-dark,\s*\[data-vt-theme='dark'\]\s*\{[^}]*color-scheme:\s*dark;/
    )
  })

  it('字体栈以 Public Sans 打头', () => {
    const family = theme('light')('--vt-font-family')
    expect(family.startsWith("'Public Sans'") || family.startsWith('"Public Sans"')).toBe(true)
    expect(family).toContain('sans-serif')
  })

  it('排版档位照搬 管理后台模板 $typography（h1–h6 / subtitle / body / button / caption / overline）', () => {
    const t = theme('light')
    const expected: Record<string, { size?: string; weight?: string; lh?: string; ls?: string }> = {
      h1: { size: '2.875rem', weight: '500', lh: '4.25rem', ls: 'normal' },
      h2: { size: '2.375rem', weight: '500', lh: '3.5rem', ls: 'normal' },
      h3: { size: '1.75rem', weight: '500', lh: '2.625rem' },
      h4: { size: '1.5rem', weight: '500', lh: '2.375rem', ls: 'normal' },
      h5: { size: '1.125rem', weight: '500', lh: '1.75rem' },
      h6: { size: '0.9375rem', weight: '500', lh: '1.375rem', ls: 'normal' },
      'subtitle-1': { size: '0.9375rem', weight: '400', lh: '1.375rem', ls: '0.009375em' },
      'subtitle-2': { size: '0.8125rem', weight: '400', lh: '1.25rem', ls: 'normal' },
      'body-1': { size: '0.9375rem', weight: '400', lh: '1.375rem', ls: 'normal' },
      'body-2': { size: '0.8125rem', weight: '400', lh: '1.25rem', ls: 'normal' },
      button: {
        size: '0.9375rem',
        weight: '500',
        lh: '1.125rem',
        ls: '0.0269rem'
      },
      caption: { size: '0.8125rem', weight: '400', lh: '1.125rem', ls: '0.025rem' },
      overline: { size: '0.75rem', weight: '400', lh: '0.875rem', ls: '0.05rem' }
    }
    for (const [role, values] of Object.entries(expected)) {
      if (values.size) expect(t(`--vt-typography-${role}-size`), role).toBe(values.size)
      if (values.weight) expect(t(`--vt-typography-${role}-weight`), role).toBe(values.weight)
      if (values.lh) expect(t(`--vt-typography-${role}-line-height`), role).toBe(values.lh)
      if (values.ls) expect(t(`--vt-typography-${role}-letter-spacing`), role).toBe(values.ls)
    }
    // 文案转换沿用 Vuetify 默认（button 被 默认主题覆盖为 capitalize）
    expect(t('--vt-typography-button-text-transform')).toBe('capitalize')
    expect(t('--vt-typography-overline-text-transform')).toBe('uppercase')
    // 控件字号别名映射到 默认主题排版档位
    expect(t('--vt-font-size-xs')).toBe('0.75rem')
    expect(t('--vt-font-size-sm')).toBe('0.8125rem')
    expect(t('--vt-font-size-md')).toBe('0.9375rem')
    expect(t('--vt-font-size-lg')).toBe('1.125rem')
  })

  it('圆角以 6px 为基准（sm 4px / lg 8px）', () => {
    const t = theme('light')
    expect(t('--vt-radius-sm')).toBe('4px')
    expect(t('--vt-radius-md')).toBe('6px')
    expect(t('--vt-radius-lg')).toBe('8px')
    expect(t('--vt-radius-full')).toBe('9999px')
  })

  it('elevation 阴影与 管理后台模板 $shadow-key-umbra 一致，亮 / 暗阴影色与不透明度正确', () => {
    const l = theme('light')
    expect(l('--vt-elevation-0')).toBe('0 0 0 0 rgb(47 43 61 / 1)')
    expect(l('--vt-elevation-1')).toBe('0 2px 4px rgb(47 43 61 / 0.12)')
    expect(l('--vt-elevation-2')).toBe('0 1px 6px rgb(47 43 61 / 0.1)')
    expect(l('--vt-elevation-3')).toBe('0 3px 8px rgb(47 43 61 / 0.14)')
    expect(l('--vt-elevation-4')).toBe('0 2px 8px rgb(47 43 61 / 0.12)')
    expect(l('--vt-elevation-6')).toBe('0 3px 12px rgb(47 43 61 / 0.14)')
    expect(l('--vt-elevation-8')).toBe('0 4px 18px rgb(47 43 61 / 0.16)')
    expect(l('--vt-elevation-10')).toBe('0 5px 30px rgb(47 43 61 / 0.18)')
    expect(l('--vt-elevation-19')).toBe('0 8px 24px 6px rgb(47 43 61 / 0.28)')
    expect(l('--vt-elevation-24')).toBe('0 10px 30px rgb(47 43 61 / 0.34)')
    for (let level = 0; level <= 24; level++) {
      expect(l(`--vt-elevation-${level}`), `elevation-${level}`).toBeTruthy()
    }
    expect(l('--vt-shadow-xs')).toBe('0 1px 6px rgb(47 43 61 / 0.1)')
    expect(l('--vt-shadow-sm')).toBe('0 2px 8px rgb(47 43 61 / 0.12)')
    expect(l('--vt-shadow-md')).toBe('0 3px 12px rgb(47 43 61 / 0.14)')
    expect(l('--vt-shadow-lg')).toBe('0 4px 18px rgb(47 43 61 / 0.16)')
    expect(l('--vt-shadow-xl')).toBe('0 5px 30px rgb(47 43 61 / 0.18)')
    expect(l('--vt-shadow-popover')).toBe('0 4px 18px rgb(47 43 61 / 0.16)')

    const d = theme('dark')
    expect(d('--vt-elevation-2')).toBe('0 1px 6px rgb(19 17 32 / 0.16)')
    expect(d('--vt-elevation-4')).toBe('0 2px 8px rgb(19 17 32 / 0.18)')
    expect(d('--vt-elevation-6')).toBe('0 3px 12px rgb(19 17 32 / 0.2)')
    expect(d('--vt-elevation-8')).toBe('0 4px 18px rgb(19 17 32 / 0.22)')
    expect(d('--vt-elevation-10')).toBe('0 5px 30px rgb(19 17 32 / 0.24)')
    expect(d('--vt-shadow-sm')).toBe('0 2px 8px rgb(19 17 32 / 0.18)')
  })

  it('禁用态不透明度对齐 默认主题（0.4）', () => {
    expect(theme('light')('--vt-disabled-opacity')).toBe('0.4')
  })

  it('悬浮提示令牌对齐 默认主题色板 tooltip-background 与前景', () => {
    expect(palette['--vt-palette-light-tooltip']).toBe('#2f2b3d')
    expect(palette['--vt-palette-dark-tooltip']).toBe('#f7f4ff')
    expect(theme('light')('--vt-color-tooltip')).toBe('#2f2b3d')
    expect(theme('light')('--vt-color-on-tooltip')).toBe('#ffffff')
    expect(theme('dark')('--vt-color-tooltip')).toBe('#f7f4ff')
    expect(theme('dark')('--vt-color-on-tooltip')).toBe('#2f3349')
  })

  it('组件样式只引用语义令牌，不写具体色值', () => {
    for (const file of [
      'button.css',
      'btn-toggle.css',
      'slide-group.css',
      'text-field.css',
      'otp-input.css',
      'checkbox.css',
      'radio-group.css',
      'form-field.css',
      'switch.css',
      'select.css',
      'menu.css',
      'grid.css',
      'card.css',
      'alert.css',
      'divider.css',
      'icon.css',
      'img.css',
      'avatar.css',
      'table.css',
      'progress.css',
      'badge.css',
      'chip.css',
      'list.css',
      'transitions.css',
      'tooltip.css'
    ]) {
      const content = readFileSync(resolve(stylesDir, file), 'utf8').replace(
        /\/\*[\s\S]*?\*\//g,
        ''
      )
      expect(content, file).not.toMatch(/#[0-9a-f]{3,8}\b/i)
      expect(content, file).not.toMatch(/\brgba?\(\s*\d/)
    }
  })
})
