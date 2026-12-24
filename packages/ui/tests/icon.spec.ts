import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { registerIconifyCollection, VtIcon } from '../src'
import { defaultIcons } from '../src/icons'

describe('VtIcon 图标渲染（默认皮肤）', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('tabler / mdi / fa 图标字符串离线渲染真实 SVG，不发起网络请求', () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    const cases = [
      ['tabler-home', '0 0 24 24'],
      ['mdi-account', '0 0 24 24'],
      ['fa-user', '0 0 1280 1536']
    ] as const

    for (const [icon, viewBox] of cases) {
      const wrapper = mount(VtIcon, { props: { icon } })
      const root = wrapper.find('.vt-icon')
      expect(root.exists(), icon).toBe(true)
      expect(root.attributes('data-vt-part')).toBe('icon')
      const svg = root.find('svg')
      expect(svg.exists(), icon).toBe(true)
      expect(svg.attributes('viewBox'), icon).toBe(viewBox)
      expect(svg.attributes('aria-hidden'), icon).toBe('true')
      expect(svg.html().length, icon).toBeGreaterThan(100)
      wrapper.unmount()
    }

    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('接受 Iconify 规范写法（tabler:home），与连字符写法渲染同一图标', () => {
    const hyphen = mount(VtIcon, { props: { icon: 'tabler-home' } })
    const colon = mount(VtIcon, { props: { icon: 'tabler:home' } })
    expect(colon.find('svg').exists()).toBe(true)
    expect(colon.find('svg').attributes('viewBox')).toBe(hyphen.find('svg').attributes('viewBox'))
    expect(colon.find('svg').html()).toBe(hyphen.find('svg').html())
  })

  it('默认插槽里的文本也可作为图标名（与 Vuetify VIcon 一致）', () => {
    const wrapper = mount(VtIcon, { slots: { default: () => 'tabler-home' } })
    const svg = wrapper.find('svg')
    expect(svg.exists()).toBe(true)
    expect(svg.attributes('viewBox')).toBe('0 0 24 24')
  })

  it('图标不可用时回退渲染默认插槽内容；无插槽时根元素仍在但不输出 svg', () => {
    const fallback = mount(VtIcon, {
      props: { icon: 'tabler-not-a-real-icon' },
      slots: { default: () => h('span', { class: 'fallback' }, '无图标') }
    })
    expect(fallback.find('svg').exists()).toBe(false)
    expect(fallback.find('.fallback').text()).toBe('无图标')

    const empty = mount(VtIcon, { props: { icon: 'tabler-not-a-real-icon' } })
    expect(empty.find('.vt-icon').exists()).toBe(true)
    expect(empty.find('svg').exists()).toBe(false)
    expect(empty.text()).toBe('')
  })

  it('没有 icon 时，元素形式的默认插槽原样渲染，不会被当作图标名', () => {
    const wrapper = mount(VtIcon, {
      slots: { default: () => h('span', { class: 'custom' }, '自定义') }
    })
    expect(wrapper.find('svg').exists()).toBe(false)
    expect(wrapper.find('.custom').text()).toBe('自定义')
  })

  it('registerIconifyCollection 可按需注册完整图标集（含别名）', () => {
    registerIconifyCollection({
      prefix: 'test',
      width: 24,
      height: 24,
      icons: {
        star: { body: '<path fill="currentColor" d="M0 0h24v24H0z"/>' }
      },
      aliases: {
        'star-alias': { parent: 'star' }
      }
    })

    const direct = mount(VtIcon, { props: { icon: 'test-star' } })
    expect(direct.find('svg').exists()).toBe(true)

    const alias = mount(VtIcon, { props: { icon: 'test:star-alias' } })
    expect(alias.find('svg').exists()).toBe(true)
    expect(alias.find('svg').html()).toBe(direct.find('svg').html())
  })
})

describe('VtIcon 尺寸与颜色', () => {
  it('size 档位走 data-size（默认 default），数字 / 数字字符串 / CSS 长度走内联 font-size', () => {
    for (const keyword of ['x-small', 'small', 'default', 'large', 'x-large']) {
      const root = mount(VtIcon, { props: { icon: 'tabler-home', size: keyword } }).find('.vt-icon')
      expect(root.attributes('data-size'), keyword).toBe(keyword)
      expect((root.element as HTMLElement).style.fontSize, keyword).toBe('')
    }
    // Vuetify 默认 size = 'default'（1.5em）
    const normal = mount(VtIcon, { props: { icon: 'tabler-home' } })
    expect(normal.find('.vt-icon').attributes('data-size')).toBe('default')

    const cases: Array<[number | string, string]> = [
      [20, '20px'],
      ['18', '18px'],
      ['1.25rem', '1.25rem']
    ]
    for (const [size, expected] of cases) {
      const wrapper = mount(VtIcon, { props: { icon: 'tabler-home', size } })
      const root = wrapper.find('.vt-icon')
      expect(root.attributes('data-size')).toBeUndefined()
      expect((root.element as HTMLElement).style.fontSize, String(size)).toBe(expected)
    }
  })

  it('外部 style 优先于内部 font-size（对齐 Vuetify props.style 放最后）', () => {
    const wrapper = mount(VtIcon, {
      props: { icon: 'tabler-home', size: 24 },
      attrs: { style: 'font-size: 32px' }
    })
    expect((wrapper.find('.vt-icon').element as HTMLElement).style.fontSize).toBe('32px')
  })

  it('语义色写入 data-color，由 --vt-color-* 令牌着色，不写内联色值', () => {
    const semantic = [
      'primary',
      'secondary',
      'success',
      'info',
      'warning',
      'danger',
      'error',
      'high-emphasis',
      'medium-emphasis',
      'disabled'
    ]
    for (const color of semantic) {
      const root = mount(VtIcon, { props: { icon: 'tabler-home', color } }).find('.vt-icon')
      expect(root.attributes('data-color'), color).toBe(color)
      expect((root.element as HTMLElement).style.getPropertyValue('--vt-icon-color'), color).toBe(
        ''
      )
    }
  })

  it('任意 CSS 颜色写入 --vt-icon-color 内联变量，未知色名忽略', () => {
    for (const color of ['#ff0000', 'var(--vt-color-primary)', 'rgb(1 2 3)', 'hsl(210 90% 50%)']) {
      const root = mount(VtIcon, { props: { icon: 'tabler-home', color } }).find('.vt-icon')
      expect(root.attributes('data-color'), color).toBeUndefined()
      expect((root.element as HTMLElement).style.getPropertyValue('--vt-icon-color'), color).toBe(
        color
      )
    }
    for (const color of ['white', 'not-a-color']) {
      const root = mount(VtIcon, { props: { icon: 'tabler-home', color } }).find('.vt-icon')
      expect(root.attributes('data-color'), color).toBeUndefined()
      expect((root.element as HTMLElement).style.getPropertyValue('--vt-icon-color'), color).toBe(
        ''
      )
    }
  })
})

describe('VtIcon 状态、布局与无障碍', () => {
  it('start / end / disabled 输出存在即生效的 data 属性；未传时不输出', () => {
    const wrapper = mount(VtIcon, {
      props: { icon: 'tabler-home', start: true, end: true, disabled: true }
    })
    const root = wrapper.find('.vt-icon')
    expect(root.attributes('data-start')).toBe('')
    expect(root.attributes('data-end')).toBe('')
    expect(root.attributes('data-disabled')).toBe('')

    const normal = mount(VtIcon, { props: { icon: 'tabler-home' } })
    const normalRoot = normal.find('.vt-icon')
    expect(normalRoot.attributes('data-start')).toBeUndefined()
    expect(normalRoot.attributes('data-end')).toBeUndefined()
    expect(normalRoot.attributes('data-disabled')).toBeUndefined()
    expect(normalRoot.attributes('data-clickable')).toBeUndefined()
    expect(normalRoot.attributes('data-color')).toBeUndefined()
  })

  it('默认是装饰性图标：根与内部 svg 都 aria-hidden，无 role', () => {
    const root = mount(VtIcon, { props: { icon: 'tabler-home' } }).find('.vt-icon')
    expect(root.attributes('aria-hidden')).toBe('true')
    expect(root.attributes('role')).toBeUndefined()
    expect(root.find('svg').attributes('aria-hidden')).toBe('true')
  })

  it('label 提供可访问名称：role=img + aria-label，不再 aria-hidden', () => {
    const root = mount(VtIcon, {
      props: { icon: 'tabler-home', label: '首页' }
    }).find('.vt-icon')
    expect(root.attributes('role')).toBe('img')
    expect(root.attributes('aria-label')).toBe('首页')
    expect(root.attributes('aria-hidden')).toBeUndefined()
    expect(root.find('svg').attributes('aria-hidden')).toBe('true')
  })

  it('传入 aria-label 属性时同样视为有可访问名称，不被内部 aria-hidden 覆盖', () => {
    const root = mount(VtIcon, {
      props: { icon: 'tabler-home' },
      attrs: { 'aria-label': '搜索' }
    }).find('.vt-icon')
    expect(root.attributes('role')).toBe('img')
    expect(root.attributes('aria-label')).toBe('搜索')
    expect(root.attributes('aria-hidden')).toBeUndefined()
  })

  it('绑定点击事件时成为可交互图标：role=button、tabindex=0、移除 aria-hidden 并响应点击', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VtIcon, {
      props: { icon: 'tabler-home', label: '首页' },
      attrs: { onClick }
    })
    const root = wrapper.find('.vt-icon')
    expect(root.attributes('role')).toBe('button')
    expect(root.attributes('tabindex')).toBe('0')
    expect(root.attributes('data-clickable')).toBe('')
    expect(root.attributes('aria-hidden')).toBeUndefined()
    await root.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)

    const disabled = mount(VtIcon, {
      props: { icon: 'tabler-home', disabled: true },
      attrs: { onClick }
    }).find('.vt-icon')
    expect(disabled.attributes('role')).toBe('button')
    expect(disabled.attributes('tabindex')).toBe('-1')
    expect(disabled.attributes('aria-disabled')).toBe('true')
  })

  it('tag 可更换根标签；外部 class / style / attrs 透传并与内部尺寸样式合并', () => {
    const span = mount(VtIcon, { props: { icon: 'tabler-home', tag: 'span' } })
    expect(span.element.tagName).toBe('SPAN')

    const wrapper = mount(VtIcon, {
      props: { icon: 'tabler-home', size: 20 },
      attrs: { class: 'me-2', style: 'opacity: 0.5', 'data-testid': 'icon' }
    })
    const root = wrapper.find('.vt-icon')
    expect(root.classes()).toContain('me-2')
    expect(root.attributes('data-testid')).toBe('icon')
    const el = root.element as HTMLElement
    expect(el.style.opacity).toBe('0.5')
    expect(el.style.fontSize).toBe('20px')
  })

  it('带 label 的图标通过 axe 无障碍检查', async () => {
    const wrapper = mount(VtIcon, {
      props: { icon: 'tabler-home', label: '首页' },
      attachTo: document.body
    })
    expect(
      await axe(wrapper.find('.vt-icon').element, { rules: { region: { enabled: false } } })
    ).toHaveNoViolations()
    wrapper.unmount()
  })
})

describe('VtIcon 组件内部默认图标', () => {
  it('默认图标清单与 默认主题的 icons / defaults 覆盖对齐', () => {
    expect(defaultIcons.close).toBe('tabler-x')
    expect(defaultIcons.expand).toBe('tabler-chevron-down')
    expect(defaultIcons.collapse).toBe('tabler-chevron-up')
    expect(defaultIcons.success).toBe('tabler-circle-check')
    expect(defaultIcons.checkboxOn).toBe('mdi-checkbox-marked')
    expect(defaultIcons.checkboxIndeterminate).toBe('mdi-minus-box')
    expect(defaultIcons.radioOff).toBe('mdi-radiobox-blank')
  })

  it('默认图标全部来自同一套离线 Iconify 数据，可直接用 VtIcon 渲染', () => {
    for (const [name, icon] of Object.entries(defaultIcons)) {
      const wrapper = mount(VtIcon, { props: { icon } })
      expect(wrapper.find('svg').exists(), `${name} -> ${icon}`).toBe(true)
      wrapper.unmount()
    }
  })
})

describe('VtIcon SSR', () => {
  it('服务端渲染输出真实 SVG 与属性，客户端 hydrate 无 mismatch 警告', async () => {
    const App = {
      render: () => h(VtIcon, { icon: 'tabler-home', size: 20, color: 'primary', label: '首页' })
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-icon')
    expect(html).toContain('<svg')
    expect(html).toContain('data-color="primary"')
    expect(html).toContain('aria-label="首页"')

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

describe('icon.css 令牌规范', () => {
  const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
  const iconCss = readFileSync(resolve(stylesDir, 'icon.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  )
  const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
  const indexCss = readFileSync(resolve(stylesDir, 'index.css'), 'utf8')

  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(iconCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(iconCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...iconCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-icon-')) continue // 组件局部变量
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('基础尺寸、颜色变量与 Vuetify VIcon 一致', () => {
    expect(iconCss).toMatch(/\.vt-icon\s*\{[^}]*width:\s*1em/s)
    expect(iconCss).toMatch(/\.vt-icon\s*\{[^}]*height:\s*1em/s)
    expect(iconCss).toMatch(/\.vt-icon\s*\{[^}]*display:\s*inline-flex/s)
    expect(iconCss).toMatch(/\.vt-icon\s*\{[^}]*color:\s*var\(--vt-icon-color,\s*inherit\)/s)
  })

  it('语义色映射到 --vt-color-* 语义令牌', () => {
    const mapping: Record<string, string> = {
      primary: '--vt-color-primary',
      secondary: '--vt-color-secondary',
      success: '--vt-color-success',
      info: '--vt-color-info',
      warning: '--vt-color-warning',
      danger: '--vt-color-danger',
      error: '--vt-color-danger',
      'high-emphasis': '--vt-color-text',
      'medium-emphasis': '--vt-color-text-muted',
      disabled: '--vt-color-text-disabled'
    }
    for (const [color, token] of Object.entries(mapping)) {
      expect(iconCss, color).toMatch(
        new RegExp(
          `\\.vt-icon\\[data-color='${color}'\\]\\s*\\{[^}]*--vt-icon-color:\\s*var\\(${token}\\)`,
          's'
        )
      )
    }
  })

  it('size 档位字号对齐 Vuetify VIcon 并乘 --vt-icon-size-multiplier', () => {
    expect(iconCss).toMatch(/\.vt-icon\s*\{[^}]*--vt-icon-size-multiplier:\s*1/s)
    const sizes: Record<string, string> = {
      'x-small': '1em',
      small: '1.25em',
      default: '1.5em',
      large: '1.75em',
      'x-large': '2em'
    }
    for (const [keyword, em] of Object.entries(sizes)) {
      expect(iconCss, keyword).toMatch(
        new RegExp(
          `\\.vt-icon\\[data-size='${keyword}'\\]\\s*\\{[^}]*font-size:\\s*calc\\(var\\(--vt-icon-size-multiplier\\) \\* ${em.replace('.', '\\.')}\\)`,
          's'
        )
      )
    }
  })

  it('start / end 间距 8px、disabled 不透明度 0.38、clickable 指针光标', () => {
    expect(iconCss).toMatch(/\.vt-icon\[data-start\]\s*\{[^}]*margin-inline-end:\s*8px/s)
    expect(iconCss).toMatch(/\.vt-icon\[data-end\]\s*\{[^}]*margin-inline-start:\s*8px/s)
    expect(iconCss).toMatch(/\.vt-icon\[data-disabled\]\s*\{[^}]*opacity:\s*0\.38/s)
    expect(iconCss).toMatch(/\.vt-icon\[data-disabled\]\s*\{[^}]*pointer-events:\s*none/s)
    expect(iconCss).toMatch(/\.vt-icon\[data-clickable\]\s*\{[^}]*cursor:\s*pointer/s)
  })

  it('styles/index.css 引入 icon.css', () => {
    expect(indexCss).toContain("@import './icon.css';")
  })
})
