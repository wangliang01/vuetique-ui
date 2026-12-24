import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtAvatar } from '../src'

const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
const avatarCss = readFileSync(resolve(stylesDir, 'avatar.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
)
const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
const indexCss = readFileSync(resolve(stylesDir, 'index.css'), 'utf8')

describe('VtAvatar 基础渲染与默认值', () => {
  it('默认渲染 flat 变体、default 尺寸、圆形（不输出 data-rounded），默认插槽显示首字母', () => {
    const wrapper = mount(VtAvatar, { slots: { default: () => 'PI' } })
    const root = wrapper.find('.vt-avatar')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('data-vt-part')).toBe('avatar')
    expect(root.attributes('data-variant')).toBe('flat')
    expect(root.attributes('data-color')).toBeUndefined()
    expect(root.attributes('data-size')).toBe('default')
    expect(root.attributes('data-rounded')).toBeUndefined()
    expect(root.text()).toBe('PI')
    expect(root.find('.vt-avatar__underlay').attributes('aria-hidden')).toBe('true')
  })

  it('默认插槽优先于 image / icon；外部 class / style / attrs 透传', () => {
    const wrapper = mount(VtAvatar, {
      props: { image: '/a.png', alt: '图', icon: 'tabler-home' },
      attrs: { class: 'me-2', style: 'opacity: 0.5', 'data-testid': 'avatar' },
      slots: { default: () => 'AB' }
    })
    const root = wrapper.find('.vt-avatar')
    expect(root.text()).toBe('AB')
    expect(root.find('img').exists()).toBe(false)
    expect(root.find('.vt-icon').exists()).toBe(false)
    expect(root.classes()).toContain('me-2')
    expect(root.attributes('data-testid')).toBe('avatar')
    expect((root.element as HTMLElement).style.opacity).toBe('0.5')
  })
})

describe('VtAvatar 尺寸', () => {
  it('五个预设档位输出 data-size，不写内联宽高', () => {
    for (const size of ['x-small', 'small', 'default', 'large', 'x-large'] as const) {
      const root = mount(VtAvatar, { props: { size } }).find('.vt-avatar')
      expect(root.attributes('data-size'), size).toBe(size)
      const style = (root.element as HTMLElement).style
      expect(style.width, size).toBe('')
      expect(style.height, size).toBe('')
    }
  })

  it('有 IntersectionObserver 时进入视口才渲染 img（对齐 Vuetify VImg 懒加载）', async () => {
    let callback: IntersectionObserverCallback | undefined
    const observed: Element[] = []
    class MockObserver {
      constructor(cb: IntersectionObserverCallback) {
        callback = cb
      }
      observe(element: Element) {
        observed.push(element)
      }
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', MockObserver)

    const wrapper = mount(VtAvatar, { props: { image: '/logo.png' } })
    expect(wrapper.find('img.vt-avatar__image').exists()).toBe(false)
    expect(observed).toHaveLength(1)

    callback?.(
      [{ isIntersecting: true, target: observed[0] }] as IntersectionObserverEntry[],
      {} as IntersectionObserver
    )
    await nextTick()
    expect(wrapper.find('img.vt-avatar__image').attributes('src')).toBe('/logo.png')
    vi.unstubAllGlobals()
  })

  it('数字与数字字符串按 px 写入内联宽高，其他 CSS 长度原样使用', () => {
    const cases: Array<[number | string, string]> = [
      [38, '38px'],
      ['26', '26px'],
      ['3rem', '3rem'],
      ['50%', '50%']
    ]
    for (const [size, expected] of cases) {
      const root = mount(VtAvatar, { props: { size } }).find('.vt-avatar')
      expect(root.attributes('data-size'), String(size)).toBeUndefined()
      const style = (root.element as HTMLElement).style
      expect(style.width, String(size)).toBe(expected)
      expect(style.height, String(size)).toBe(expected)
    }
  })
})

describe('VtAvatar 颜色与变体', () => {
  it('variant 支持六种变体，默认 flat', () => {
    for (const variant of ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain'] as const) {
      const root = mount(VtAvatar, { props: { variant } }).find('.vt-avatar')
      expect(root.attributes('data-variant')).toBe(variant)
    }
    expect(mount(VtAvatar).find('.vt-avatar').attributes('data-variant')).toBe('flat')
  })

  it('语义色输出 data-color，由 CSS 令牌着色，不写内联色值', () => {
    const semantic = [
      'primary',
      'secondary',
      'success',
      'info',
      'warning',
      'danger',
      'error',
      'default'
    ]
    for (const color of semantic) {
      const root = mount(VtAvatar, { props: { color, variant: 'elevated' } }).find('.vt-avatar')
      expect(root.attributes('data-color'), color).toBe(color)
      const style = (root.element as HTMLElement).style
      expect(style.backgroundColor, color).toBe('')
      expect(style.color, color).toBe('')
    }
  })

  it('自定义 CSS 颜色：实底变体作背景并按 getForeground 选前景，非实底变体作文字色', () => {
    const dark = mount(VtAvatar, { props: { color: '#3b5998', variant: 'flat' } }).find(
      '.vt-avatar'
    )
    expect(dark.attributes('data-color')).toBeUndefined()
    expect((dark.element as HTMLElement).style.backgroundColor).toBe('#3b5998')
    expect((dark.element as HTMLElement).style.color).toBe('#ffffff')

    const light = mount(VtAvatar, {
      props: { color: 'rgb(255, 255, 255)', variant: 'elevated' }
    }).find('.vt-avatar')
    expect((light.element as HTMLElement).style.backgroundColor).toBe('rgb(255, 255, 255)')
    expect((light.element as HTMLElement).style.color).toBe('#000000')

    const translucent = mount(VtAvatar, {
      props: { color: 'rgba(47, 43, 61, 0.06)', variant: 'flat' }
    }).find('.vt-avatar')
    expect((translucent.element as HTMLElement).style.backgroundColor).toBe(
      'rgba(47, 43, 61, 0.06)'
    )
    expect((translucent.element as HTMLElement).style.color).toBe('')

    const tonal = mount(VtAvatar, { props: { color: '#e83e8c', variant: 'tonal' } }).find(
      '.vt-avatar'
    )
    expect((tonal.element as HTMLElement).style.color).toBe('#e83e8c')
    expect((tonal.element as HTMLElement).style.backgroundColor).toBe('')

    const cssVar = mount(VtAvatar, {
      props: { color: 'var(--vt-color-success)', variant: 'flat' }
    }).find('.vt-avatar')
    expect((cssVar.element as HTMLElement).style.backgroundColor).toBe('var(--vt-color-success)')
    expect((cssVar.element as HTMLElement).style.color).toBe('')
  })

  it('无法识别的颜色名被忽略', () => {
    const root = mount(VtAvatar, {
      props: { color: 'not-a-color', variant: 'elevated' }
    }).find('.vt-avatar')
    expect(root.attributes('data-color')).toBeUndefined()
    const style = (root.element as HTMLElement).style
    expect(style.backgroundColor).toBe('')
    expect(style.color).toBe('')
  })
})

describe('VtAvatar 图标与图片', () => {
  it('icon 用 VtIcon 渲染离线 SVG；有默认插槽时让位插槽', () => {
    const wrapper = mount(VtAvatar, { props: { icon: 'tabler-home', color: 'primary' } })
    const icon = wrapper.find('.vt-avatar > .vt-icon')
    expect(icon.exists()).toBe(true)
    expect(icon.find('svg').exists()).toBe(true)
    expect(icon.attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('img').exists()).toBe(false)

    const slotted = mount(VtAvatar, {
      props: { icon: 'tabler-home' },
      slots: { default: () => 'PI' }
    })
    expect(slotted.find('.vt-icon').exists()).toBe(false)
    expect(slotted.text()).toBe('PI')
  })

  it('image 渲染铺满的 img，alt 透传；默认 alt 为空字符串（装饰性）；image 优先于 icon', async () => {
    class ImmediateObserver {
      constructor(private callback: IntersectionObserverCallback) {}
      observe(element: Element) {
        this.callback(
          [{ isIntersecting: true, target: element }] as IntersectionObserverEntry[],
          this as unknown as IntersectionObserver
        )
      }
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', ImmediateObserver)
    try {
      const withAlt = mount(VtAvatar, { props: { image: '/logo.png', alt: '用户头像' } })
      await nextTick()
      const img = withAlt.find('img.vt-avatar__image')
      expect(img.exists()).toBe(true)
      expect(img.attributes('src')).toBe('/logo.png')
      expect(img.attributes('alt')).toBe('用户头像')
      expect(withAlt.find('.vt-icon').exists()).toBe(false)

      const noAlt = mount(VtAvatar, { props: { image: '/logo.png' } })
      await nextTick()
      expect(noAlt.find('img.vt-avatar__image').attributes('alt')).toBe('')

      const both = mount(VtAvatar, { props: { image: '/logo.png', icon: 'tabler-home' } })
      await nextTick()
      expect(both.find('img.vt-avatar__image').exists()).toBe(true)
      expect(both.find('.vt-icon').exists()).toBe(false)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('VtAvatar 圆角', () => {
  it('默认圆形不输出 data-rounded；rounded 支持 true / false / 0 / 档位；square 等价 rounded="0"', () => {
    expect(mount(VtAvatar).find('.vt-avatar').attributes('data-rounded')).toBeUndefined()
    expect(
      mount(VtAvatar, { props: { rounded: true } })
        .find('.vt-avatar')
        .attributes('data-rounded')
    ).toBe('true')
    expect(
      mount(VtAvatar, { props: { rounded: '' } })
        .find('.vt-avatar')
        .attributes('data-rounded')
    ).toBe('true')
    expect(
      mount(VtAvatar, { props: { rounded: false } })
        .find('.vt-avatar')
        .attributes('data-rounded')
    ).toBe('0')
    expect(
      mount(VtAvatar, { props: { rounded: 0 } })
        .find('.vt-avatar')
        .attributes('data-rounded')
    ).toBe('0')
    for (const rounded of ['sm', 'lg', 'xl', 'pill', 'circle', 'shaped']) {
      expect(
        mount(VtAvatar, { props: { rounded } }).find('.vt-avatar').attributes('data-rounded')
      ).toBe(rounded)
    }
    expect(
      mount(VtAvatar, { props: { square: true } })
        .find('.vt-avatar')
        .attributes('data-rounded')
    ).toBe('0')
    expect(
      mount(VtAvatar, { props: { square: true, rounded: 'lg' } })
        .find('.vt-avatar')
        .attributes('data-rounded')
    ).toBe('lg')
  })
})

describe('VtAvatar 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('文本头像与带 alt 的图片头像通过 axe 无障碍检查', async () => {
    const text = mount(VtAvatar, {
      slots: { default: () => 'PI' },
      attachTo: document.body
    })
    expect(await axe(text.find('.vt-avatar').element, axeRules)).toHaveNoViolations()
    text.unmount()

    const image = mount(VtAvatar, {
      props: { image: '/logo.png', alt: '用户头像' },
      attachTo: document.body
    })
    expect(await axe(image.find('.vt-avatar').element, axeRules)).toHaveNoViolations()
    image.unmount()
  })

  it('SSR 输出头像结构，客户端 hydrate 无 mismatch', async () => {
    const App = {
      render: () =>
        h('div', [
          h(VtAvatar, { size: 38, color: 'primary', rounded: true }, () => 'PI'),
          h(VtAvatar, { icon: 'tabler-home', color: 'primary' }),
          h(VtAvatar, { image: '/logo.png', alt: '用户头像', variant: 'tonal' })
        ])
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-avatar')
    expect(html).toContain('data-variant="flat"')
    expect(html).toContain('data-color="primary"')
    expect(html).toContain('width:38px')
    expect(html).toContain('data-rounded="true"')
    expect(html).toContain('<svg')
    expect(html).not.toContain('vt-avatar__image')
    expect(html).not.toContain('src="/logo.png"')

    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const warns: string[] = []
    const app = createSSRApp(App)
    app.config.warnHandler = (msg) => warns.push(msg)
    app.mount(container)
    await nextTick()
    app.unmount()
    container.remove()
    expect(warns).toEqual([])
  })
})

describe('avatar.css 令牌规范与样式规则', () => {
  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(avatarCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(avatarCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...avatarCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-avatar-')) continue // 组件局部变量
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('基础布局与 Vuetify VAvatar 一致：inline-flex 居中、圆形、溢出裁剪', () => {
    expect(avatarCss).toMatch(/\.vt-avatar\s*\{[^}]*display:\s*inline-flex/s)
    expect(avatarCss).toMatch(/\.vt-avatar\s*\{[^}]*align-items:\s*center/s)
    expect(avatarCss).toMatch(/\.vt-avatar\s*\{[^}]*justify-content:\s*center/s)
    expect(avatarCss).toMatch(/\.vt-avatar\s*\{[^}]*overflow:\s*hidden/s)
    expect(avatarCss).toMatch(/\.vt-avatar\s*\{[^}]*box-sizing:\s*border-box/s)
    expect(avatarCss).toMatch(/\.vt-avatar\s*\{[^}]*position:\s*relative/s)
    expect(avatarCss).toMatch(/\.vt-avatar\s*\{[^}]*border-radius:\s*50%/s)
  })

  it('五档预设尺寸 24 / 32 / 40 / 48 / 56px', () => {
    const sizes: Record<string, string> = {
      'x-small': '24px',
      small: '32px',
      default: '40px',
      large: '48px',
      'x-large': '56px'
    }
    for (const [size, value] of Object.entries(sizes)) {
      expect(avatarCss, size).toMatch(
        new RegExp(
          `\\.vt-avatar\\[data-size='${size}'\\]\\s*\\{[^}]*--vt-avatar-height:\\s*${value}`,
          's'
        )
      )
    }
  })

  it('语义色映射到 --vt-color-* 语义令牌；error 与 danger 共用危险色', () => {
    const mapping: Record<string, string> = {
      primary: '--vt-color-primary',
      secondary: '--vt-color-secondary',
      success: '--vt-color-success',
      info: '--vt-color-info',
      warning: '--vt-color-warning'
    }
    for (const [color, token] of Object.entries(mapping)) {
      expect(avatarCss, color).toMatch(
        new RegExp(
          `\\.vt-avatar\\[data-color='${color}'\\]\\s*\\{[^}]*--vt-avatar-accent:\\s*var\\(${token}\\)`,
          's'
        )
      )
    }
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-color='danger'\],\s*\.vt-avatar\[data-color='error'\]\s*\{[^}]*--vt-avatar-accent:\s*var\(--vt-color-danger\)/s
    )
  })

  it('变体：flat 默认 surface 底，elevated 加阴影，tonal 叠层 8% / 有 color 16%，plain 0.62', () => {
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-variant='elevated'\],\s*\.vt-avatar\[data-variant='flat'\]\s*\{[^}]*background-color:\s*var\(--vt-avatar-accent\)/s
    )
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-variant='elevated'\]\s*\{[^}]*box-shadow:\s*var\(--vt-elevation-1\)/s
    )
    expect(avatarCss).toMatch(/\.vt-avatar\[data-variant='flat'\]\s*\{[^}]*box-shadow:\s*none/s)
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-variant='tonal'\]\s+\.vt-avatar__underlay\s*\{[^}]*background-color:\s*currentColor;[^}]*opacity:\s*0\.08/s
    )
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-variant='tonal'\]\[data-color\]\s+\.vt-avatar__underlay\s*\{[^}]*opacity:\s*0\.16/s
    )
    expect(avatarCss).toMatch(/\.vt-avatar\[data-variant='plain'\]\s*\{[^}]*opacity:\s*0\.62/s)
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-variant='outlined'\]:not\(\[data-color\]\)\s*\{[^}]*border-color:\s*var\(--vt-color-border\)/s
    )
  })

  it('圆角档位对齐 默认主题令牌，图片 cover 铺满，图标不写死 1.5rem', () => {
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-rounded='true'\]\s*\{[^}]*border-radius:\s*var\(--vt-radius-md\)/s
    )
    expect(avatarCss).toMatch(/\.vt-avatar\[data-rounded='0'\]\s*\{[^}]*border-radius:\s*0/s)
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-rounded='sm'\]\s*\{[^}]*border-radius:\s*var\(--vt-radius-sm\)/s
    )
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-rounded='lg'\]\s*\{[^}]*border-radius:\s*var\(--vt-radius-lg\)/s
    )
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-rounded='xl'\]\s*\{[^}]*border-radius:\s*calc\(var\(--vt-radius-md\) \* 6\)/s
    )
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-rounded='pill'\]\s*\{[^}]*border-radius:\s*var\(--vt-radius-full\)/s
    )
    expect(avatarCss).toMatch(/\.vt-avatar\[data-rounded='circle'\]\s*\{[^}]*border-radius:\s*50%/s)
    expect(avatarCss).toMatch(
      /\.vt-avatar\[data-rounded='shaped'\]\s*\{[^}]*border-radius:\s*calc\(var\(--vt-radius-md\) \* 5\) 0/s
    )
    expect(avatarCss).toMatch(
      /\.vt-avatar__image\s*\{[^}]*width:\s*100%;[^}]*height:\s*100%;[^}]*object-fit:\s*cover/s
    )
    expect(avatarCss).not.toMatch(/\.vt-avatar\s+\.vt-icon/)
  })

  it('styles/index.css 引入 avatar.css', () => {
    expect(indexCss).toContain("@import './avatar.css';")
  })
})
