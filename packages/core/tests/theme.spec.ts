import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, createSSRApp, defineComponent, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  applyTheme,
  createVuetique,
  deriveTheme,
  normalizeThemeColor,
  themeToCss,
  useTheme,
  type UseThemeReturn,
  type VuetiqueOptions
} from '../src'

/* ---------- WCAG 对比度：测试里独立实现，不复用源码的色彩函数 ---------- */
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
function rgbOf(hex: string): [number, number, number] {
  const raw = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16)) as [number, number, number]
}

const SEEDS = [
  '#7367f0',
  '#0284c7',
  '#7c3aed',
  '#dc2626',
  '#e11d48',
  '#ec4899',
  '#f97316',
  '#d97706',
  '#facc15',
  '#ffff00',
  '#16a34a',
  '#00ff00',
  '#00ffff',
  '#0000ff',
  '#4b0082',
  '#ff00ff',
  '#71717a',
  '#000000',
  '#ffffff'
]

describe('deriveTheme（主色种子 → 亮 / 暗品牌令牌）', () => {
  it('示例种子 #0284c7 的派生结果锁定', () => {
    expect(deriveTheme('#0284c7')).toEqual({
      light: {
        primary: '#016fa8',
        hover: '#027cbc',
        active: '#015887',
        soft: '#ecf9ff',
        onPrimary: '#ffffff',
        focusRing: '#027cbc'
      },
      dark: {
        primary: '#6ec2ff',
        hover: '#a2d6ff',
        active: '#4ab6ff',
        soft: 'rgb(110 194 255 / 0.14)',
        onPrimary: '#002842',
        focusRing: '#6ec2ff'
      }
    })
  })

  it('任意种子都满足对比度不变量与状态可区分', () => {
    const hex6 = /^#[0-9a-f]{6}$/
    for (const seed of SEEDS) {
      const t = deriveTheme(seed)
      expect(t, seed).not.toBeNull()
      const { light, dark } = t!
      for (const palette of [light, dark]) {
        for (const key of ['primary', 'hover', 'active', 'onPrimary', 'focusRing'] as const) {
          expect(palette[key], `${seed} ${key}`).toMatch(hex6)
        }
      }
      expect(light.soft, seed).toMatch(hex6)
      expect(dark.soft, seed).toMatch(/^rgb\(\d+ \d+ \d+ \/ 0\.14\)$/)
      expect(light.onPrimary).toBe('#ffffff')
      expect(light.focusRing).toBe(light.hover)
      expect(dark.focusRing).toBe(dark.primary)

      // 亮色：白字写在 primary / hover / active 上都达到 WCAG AA（4.5:1）
      expect(contrast('#ffffff', light.primary), seed).toBeGreaterThanOrEqual(5.4)
      expect(contrast('#ffffff', light.hover), seed).toBeGreaterThanOrEqual(4.5)
      expect(contrast('#ffffff', light.active), seed).toBeGreaterThanOrEqual(7.4)
      // 亮色 soft 上写 primary 文字达到 AA
      expect(contrast(light.primary, light.soft), seed).toBeGreaterThanOrEqual(4.5)

      // 暗色：以 默认主题暗色表面 #2f3349（比页面底色 #25293c 更亮，是更难的基准）为准，
      // primary / hover / active 作为深色表面上的文字都达到 WCAG AA
      expect(contrast(dark.primary, '#2f3349'), seed).toBeGreaterThanOrEqual(5.5)
      expect(contrast(dark.hover, '#2f3349'), seed).toBeGreaterThanOrEqual(7.5)
      expect(contrast(dark.active, '#2f3349'), seed).toBeGreaterThanOrEqual(4.5)
      expect(contrast(dark.primary, '#25293c'), seed).toBeGreaterThanOrEqual(6)
      // 暗色实心按钮：on-primary 写在 primary / hover / active 上达到 AA，主色上达到 AAA
      expect(contrast(dark.onPrimary, dark.primary), seed).toBeGreaterThanOrEqual(7.5)
      expect(contrast(dark.onPrimary, dark.hover), seed).toBeGreaterThanOrEqual(7.5)
      expect(contrast(dark.onPrimary, dark.active), seed).toBeGreaterThanOrEqual(4.5)

      // hover / active 必须能和 primary 区分开
      expect(light.hover, seed).not.toBe(light.primary)
      expect(light.active, seed).not.toBe(light.primary)
      expect(dark.hover, seed).not.toBe(dark.primary)
      expect(dark.active, seed).not.toBe(dark.primary)
    }
  })

  it('支持 #rgb / #rrggbb、大小写与首尾空白，非法输入返回 null', () => {
    expect(deriveTheme('  #0284C7  ')).toEqual(deriveTheme('#0284c7'))
    expect(deriveTheme('#abc')).toEqual(deriveTheme('#aabbcc'))
    expect(normalizeThemeColor('  #ABC ')).toBe('#ABC')
    for (const bad of ['', 'red', '#12', '#12345', '#1234567', 'rgb(0 0 0)', '7367f0']) {
      expect(deriveTheme(bad), bad).toBeNull()
      expect(normalizeThemeColor(bad), bad).toBeNull()
    }
  })

  it('保持种子色相：主通道不串色，纯黑 / 纯白得到同一套中性灰主题', () => {
    const blue = deriveTheme('#0284c7')!
    const [br, bg, bb] = rgbOf(blue.light.primary)
    expect(bb).toBeGreaterThan(bg)
    expect(bg).toBeGreaterThan(br)

    const red = deriveTheme('#dc2626')!
    const [rr, rg, rb] = rgbOf(red.light.primary)
    expect(rr).toBeGreaterThan(rg)
    expect(rr).toBeGreaterThan(rb)

    const green = deriveTheme('#16a34a')!
    const [gr, gg, gb] = rgbOf(green.light.primary)
    expect(gg).toBeGreaterThan(gr)
    expect(gg).toBeGreaterThan(gb)

    const black = deriveTheme('#000000')!
    expect(deriveTheme('#ffffff')).toEqual(black)
    for (const color of [
      black.light.primary,
      black.light.hover,
      black.light.active,
      black.light.soft,
      black.dark.primary,
      black.dark.hover,
      black.dark.active,
      black.dark.onPrimary
    ]) {
      const [r, g, b] = rgbOf(color)
      expect(r, color).toBe(g)
      expect(g, color).toBe(b)
    }
  })
})

describe('applyTheme / themeToCss（DOM 注入）', () => {
  beforeEach(() => {
    document.head.querySelectorAll('style[data-vt-theme]').forEach((el) => el.remove())
    document.documentElement.removeAttribute('style')
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('themeToCss：暗色规则排在亮色规则之后，两套各含 6 个品牌变量', () => {
    const css = themeToCss(deriveTheme('#0284c7')!)
    expect(css).toContain(
      ":root,.vt-theme-light,[data-vt-theme='light']{--vt-color-primary:#016fa8;"
    )
    expect(css).toContain(".vt-theme-dark,[data-vt-theme='dark']{--vt-color-primary:#6ec2ff;")
    expect(css.indexOf('.vt-theme-dark')).toBeGreaterThan(css.indexOf(':root'))
    for (const name of [
      '--vt-color-primary:',
      '--vt-color-primary-hover:',
      '--vt-color-primary-active:',
      '--vt-color-primary-soft:',
      '--vt-color-on-primary:',
      '--vt-color-focus-ring:'
    ]) {
      expect(css.split(name).length - 1, name).toBe(2)
    }
  })

  it('写入单个 <style data-vt-theme>，不碰 <html> 内联样式；切换时原地更新，传 null 移除', () => {
    applyTheme('#0284c7')
    let els = document.head.querySelectorAll('style[data-vt-theme]')
    expect(els).toHaveLength(1)
    expect(els[0].textContent).toBe(themeToCss(deriveTheme('#0284c7')!))
    expect(document.documentElement.getAttribute('style')).toBeNull()

    applyTheme('#7c3aed')
    els = document.head.querySelectorAll('style[data-vt-theme]')
    expect(els).toHaveLength(1)
    expect(els[0].textContent).toContain('#7e3fed')

    applyTheme(null)
    expect(document.head.querySelector('style[data-vt-theme]')).toBeNull()
  })

  it('nonce 写到 <style> 上', () => {
    applyTheme('#0284c7', { nonce: 'r4nd0m' })
    const el = document.head.querySelector<HTMLStyleElement>('style[data-vt-theme]')!
    expect(el.getAttribute('nonce')).toBe('r4nd0m')
  })

  it('非法颜色告警并忽略，不创建也不改动已有 <style>', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    applyTheme('red')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(document.head.querySelector('style[data-vt-theme]')).toBeNull()

    applyTheme('#0284c7')
    const before = document.head.querySelector('style[data-vt-theme]')!.textContent
    applyTheme('skyblue')
    expect(warn).toHaveBeenCalledTimes(2)
    expect(document.head.querySelector('style[data-vt-theme]')!.textContent).toBe(before)
  })

  it('无 document 时为空操作（SSR 安全）', () => {
    vi.stubGlobal('document', undefined)
    expect(() => applyTheme('#0284c7')).not.toThrow()
  })
})

describe('createVuetique + useTheme', () => {
  beforeEach(() => {
    document.head.querySelectorAll('style[data-vt-theme]').forEach((el) => el.remove())
  })
  afterEach(() => vi.restoreAllMocks())

  function setup(options?: VuetiqueOptions) {
    const holder: { api?: UseThemeReturn } = {}
    const Host = defineComponent({
      setup() {
        holder.api = useTheme()
        return () => h('div')
      }
    })
    const app = createApp(Host)
    app.use(createVuetique(options))
    app.mount(document.createElement('div'))
    return { app, api: holder.api! }
  }
  const styleEl = () => document.head.querySelector('style[data-vt-theme]')

  it('不传 theme：不注入任何样式，theme 为 null；setTheme 切换，setTheme(null) 回到默认', async () => {
    const { app, api } = setup()
    expect(api.theme.value).toBeNull()
    expect(styleEl()).toBeNull()

    api.setTheme('#0284c7')
    await nextTick()
    expect(api.theme.value).toBe('#0284c7')
    expect(styleEl()?.textContent).toBe(themeToCss(deriveTheme('#0284c7')!))

    api.setTheme(null)
    await nextTick()
    expect(api.theme.value).toBeNull()
    expect(styleEl()).toBeNull()
    app.unmount()
  })

  it('传入 theme：安装时立即注入；setTheme(null) 回到传入的初始主题', async () => {
    const { app, api } = setup({ theme: '  #0284C7 ' })
    expect(api.theme.value).toBe('#0284C7')
    const initialCss = themeToCss(deriveTheme('#0284c7')!)
    expect(styleEl()?.textContent).toBe(initialCss)

    api.setTheme('#7c3aed')
    await nextTick()
    expect(api.theme.value).toBe('#7c3aed')
    expect(styleEl()?.textContent).toBe(themeToCss(deriveTheme('#7c3aed')!))

    api.setTheme(null)
    await nextTick()
    expect(api.theme.value).toBe('#0284C7')
    expect(styleEl()?.textContent).toBe(initialCss)
    app.unmount()
  })

  it('非法主题色告警并忽略：初始回退默认，setTheme 保持原样', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { app, api } = setup({ theme: 'oops' })
    expect(warn).toHaveBeenCalledTimes(1)
    expect(api.theme.value).toBeNull()
    expect(styleEl()).toBeNull()

    api.setTheme('#0284c7')
    await nextTick()
    const before = styleEl()?.textContent
    api.setTheme('not-a-color')
    await nextTick()
    expect(warn).toHaveBeenCalledTimes(2)
    expect(api.theme.value).toBe('#0284c7')
    expect(styleEl()?.textContent).toBe(before)
    app.unmount()
  })

  it('应用卸载时移除注入的 <style>', () => {
    const { app } = setup({ theme: '#0284c7' })
    expect(styleEl()).not.toBeNull()
    app.unmount()
    expect(styleEl()).toBeNull()
  })

  it('未安装插件时 useTheme() 抛错并给出注册指引', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => useTheme()).toThrowError(/未安装插件/)
    expect(warn).toHaveBeenCalled()
  })

  it('SSR：renderToString 中 useTheme 可读取初始主题', async () => {
    const App = defineComponent({
      setup() {
        const { theme } = useTheme()
        return () => h('span', theme.value ?? 'default')
      }
    })
    const app = createSSRApp(App)
    app.use(createVuetique({ theme: '#0284c7' }))
    expect(await renderToString(app)).toContain('>#0284c7<')
  })
})
