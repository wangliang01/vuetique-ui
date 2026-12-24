import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import * as skin from '../src'

const { VtBtn } = skin

const VARIANTS = ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain'] as const
const COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error'] as const

describe('VtBtn（默认皮肤）', () => {
  it('默认对齐 默认主题的 Vuetify defaults：elevated / primary / default 尺寸与密度', () => {
    const wrapper = mount(VtBtn, { slots: { default: () => '保存' } })
    const root = wrapper.find('.vt-btn')
    expect(root.element.tagName).toBe('BUTTON')
    expect(root.attributes('type')).toBe('button')
    expect(root.attributes('data-vt-part')).toBe('button')
    expect(root.attributes('data-variant')).toBe('elevated')
    expect(root.attributes('data-color')).toBe('primary')
    expect(root.attributes('data-size')).toBe('default')
    expect(root.attributes('data-density')).toBe('default')
    expect(root.find('.vt-btn__content').text()).toBe('保存')
    expect(root.attributes('data-block')).toBeUndefined()
    expect(root.attributes('data-icon')).toBeUndefined()
    expect(root.attributes('data-disabled')).toBeUndefined()
    expect(root.attributes('data-loading')).toBeUndefined()
  })

  it('旧的 VtButton 导出已删除', () => {
    expect((skin as Record<string, unknown>).VtButton).toBeUndefined()
  })

  it('variant 透出 6 种 Vuetify 变体钩子', () => {
    for (const variant of VARIANTS) {
      const wrapper = mount(VtBtn, { props: { variant } })
      expect(wrapper.find('.vt-btn').attributes('data-variant')).toBe(variant)
    }
  })

  it('color 支持全部语义色（danger 与 error 都可用）', () => {
    for (const color of COLORS) {
      const wrapper = mount(VtBtn, { props: { color } })
      expect(wrapper.find('.vt-btn').attributes('data-color')).toBe(color)
    }
  })

  it('自定义 CSS 颜色通过内联局部变量传入，hover/active/soft 与前景色齐全', () => {
    const wrapper = mount(VtBtn, { props: { color: '#3B5998' } })
    const style = wrapper.find('.vt-btn').attributes('style') ?? ''
    expect(style).toContain('--vt-btn-color: #3B5998')
    expect(style).toContain('--vt-btn-color-hover: color-mix(in srgb, #3B5998 88%, #000)')
    expect(style).toContain('--vt-btn-color-active: color-mix(in srgb, #3B5998 88%, #000)')
    expect(style).toContain('--vt-btn-soft: color-mix(in srgb, #3B5998 16%, transparent)')
    expect(style).toContain('--vt-btn-on-color: #ffffff')
  })

  it('自定义颜色前景：rgb 可解析，8 位透明色与 var() 回落到表面正文色', () => {
    const rgb = mount(VtBtn, { props: { color: 'rgb(59, 89, 152)' } })
    expect(rgb.find('.vt-btn').attributes('style')).toContain('--vt-btn-on-color: #ffffff')

    const translucent = mount(VtBtn, { props: { color: '#4b465c29' } })
    expect(translucent.find('.vt-btn').attributes('style')).toContain(
      '--vt-btn-on-color: var(--vt-color-on-surface)'
    )

    const variable = mount(VtBtn, { props: { color: 'var(--vt-color-info)' } })
    expect(variable.find('.vt-btn').attributes('style')).toContain(
      '--vt-btn-on-color: var(--vt-color-on-surface)'
    )
  })

  it('default / medium-emphasis / surface 是已知语义色，不走自定义颜色分支', () => {
    for (const color of ['default', 'medium-emphasis', 'surface']) {
      const wrapper = mount(VtBtn, { props: { color } })
      expect(wrapper.find('.vt-btn').attributes('data-color')).toBe(color)
      expect(wrapper.find('.vt-btn').attributes('style') ?? '').not.toContain('--vt-btn-color')
    }
  })

  it('空串与 null color 归一为 default，不输出空 data-color', () => {
    const empty = mount(VtBtn, { props: { color: '' } })
    expect(empty.find('.vt-btn').attributes('data-color')).toBe('default')

    const nullable = mount(VtBtn, { props: { color: null as unknown as string } })
    expect(nullable.find('.vt-btn').attributes('data-color')).toBe('default')
  })

  it('size 支持 Vuetify 五档与数字（数字输出 px 尺寸）', () => {
    for (const size of ['x-small', 'small', 'default', 'large', 'x-large']) {
      const wrapper = mount(VtBtn, { props: { size } })
      expect(wrapper.find('.vt-btn').attributes('data-size')).toBe(size)
    }
    const numeric = mount(VtBtn, { props: { size: 38 } })
    expect(numeric.find('.vt-btn').attributes('style')).toContain('width: 38px')
    expect(numeric.find('.vt-btn').attributes('style')).toContain('height: 38px')
  })

  it('type 可覆盖为 submit / reset，默认 type=button', () => {
    expect(mount(VtBtn).find('.vt-btn').attributes('type')).toBe('button')
    expect(
      mount(VtBtn, { props: { type: 'submit' } })
        .find('.vt-btn')
        .attributes('type')
    ).toBe('submit')
    expect(
      mount(VtBtn, { props: { type: 'reset' } })
        .find('.vt-btn')
        .attributes('type')
    ).toBe('reset')
  })

  it('density 支持 default / comfortable / compact 与 block', () => {
    for (const density of ['default', 'comfortable', 'compact']) {
      const wrapper = mount(VtBtn, { props: { density } })
      expect(wrapper.find('.vt-btn').attributes('data-density')).toBe(density)
    }
    const block = mount(VtBtn, { props: { block: true } })
    expect(block.find('.vt-btn').attributes('data-block')).toBeDefined()
  })

  it('prepend-icon / append-icon 渲染 Iconify 图标，插槽优先', () => {
    const wrapper = mount(VtBtn, {
      props: { prependIcon: 'tabler-plus', appendIcon: 'tabler-chevron-down' },
      slots: { default: () => '新建' }
    })
    const prepend = wrapper.find('.vt-btn__prepend')
    const append = wrapper.find('.vt-btn__append')
    expect(prepend.find('svg.vt-btn__icon').exists()).toBe(true)
    expect(append.find('svg.vt-btn__icon').exists()).toBe(true)
    expect(prepend.html()).toContain('<path')

    const slotted = mount(VtBtn, {
      props: { prependIcon: 'tabler-plus' },
      slots: { prepend: () => h('i', { class: 'custom-prepend' }, '+') }
    })
    expect(slotted.find('.vt-btn__prepend .custom-prepend').exists()).toBe(true)
    expect(slotted.find('.vt-btn__prepend svg').exists()).toBe(false)
  })

  it('icon 字符串进入图标按钮模式，忽略 prepend / append', () => {
    const wrapper = mount(VtBtn, {
      props: { icon: 'tabler-search', prependIcon: 'tabler-plus', 'aria-label': '搜索' }
    })
    const root = wrapper.find('.vt-btn')
    expect(root.attributes('data-icon')).toBeDefined()
    expect(root.find('.vt-btn__content svg.vt-btn__icon').exists()).toBe(true)
    expect(root.find('.vt-btn__prepend').exists()).toBe(false)
  })

  it('icon=true 时用默认插槽作为图标按钮内容', () => {
    const wrapper = mount(VtBtn, {
      props: { icon: true, 'aria-label': '更多' },
      slots: { default: () => h('span', { class: 'custom-icon' }, '…') }
    })
    expect(wrapper.find('.vt-btn__content .custom-icon').exists()).toBe(true)
    expect(wrapper.find('.vt-btn__content svg').exists()).toBe(false)
  })

  it('loading：aria-busy、默认转圈、内容保留并可由 loader 插槽替换', () => {
    const wrapper = mount(VtBtn, {
      props: { loading: true },
      slots: { default: () => '提交' }
    })
    const root = wrapper.find('.vt-btn')
    expect(root.attributes('aria-busy')).toBe('true')
    expect(root.attributes('data-loading')).toBeDefined()
    expect(root.attributes('disabled')).toBeDefined()
    expect(root.find('.vt-btn__loader .vt-btn__spinner').exists()).toBe(true)
    expect(root.find('.vt-btn__content').text()).toBe('提交')

    const custom = mount(VtBtn, {
      props: { loading: true },
      slots: { loader: () => h('span', { class: 'custom-loader' }, 'Loading...') }
    })
    expect(custom.find('.vt-btn__loader .custom-loader').exists()).toBe(true)
    expect(custom.find('.vt-btn__spinner').exists()).toBe(false)
  })

  it('disabled：原生 disabled + aria-disabled + data-disabled', () => {
    const wrapper = mount(VtBtn, { props: { disabled: true } })
    const root = wrapper.find('.vt-btn')
    expect(root.attributes('disabled')).toBeDefined()
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.attributes('data-disabled')).toBeDefined()
  })

  it('loading 链接设置 tabindex=-1，避免键盘聚焦到加载中的链接', () => {
    const wrapper = mount(VtBtn, { props: { href: '/checkout', loading: true } })
    expect(wrapper.find('a.vt-btn').attributes('tabindex')).toBe('-1')

    const normal = mount(VtBtn, { props: { href: '/checkout' } })
    expect(normal.find('a.vt-btn').attributes('tabindex')).toBeUndefined()
  })

  it('href / to：渲染 <a>，不带 type，保留目标地址与原生属性', () => {
    const wrapper = mount(VtBtn, {
      props: { href: 'https://example.com' },
      attrs: { target: '_blank', rel: 'noopener noreferrer' },
      slots: { default: () => '外链' }
    })
    expect(wrapper.find('button').exists()).toBe(false)
    const link = wrapper.find('a.vt-btn')
    expect(link.attributes('href')).toBe('https://example.com')
    expect(link.attributes('type')).toBeUndefined()
    expect(link.attributes('target')).toBe('_blank')

    const internal = mount(VtBtn, { props: { to: '/guide/getting-started' } })
    expect(internal.find('a.vt-btn').attributes('href')).toBe('/guide/getting-started')
  })

  it('存在 RouterLink 时使用 useLink 的 href，点击走客户端导航', async () => {
    const navigate = vi.fn()
    const FakeRouterLink = {
      useLink: () => ({ route: { value: { href: '/components/button' } }, navigate })
    }
    const wrapper = mount(VtBtn, {
      props: { to: { name: 'components-button' } },
      global: { components: { RouterLink: FakeRouterLink } }
    })
    const link = wrapper.find('a.vt-btn')
    expect(link.attributes('href')).toBe('/components/button')
    await link.trigger('click')
    expect(navigate).toHaveBeenCalledTimes(1)

    const disabled = mount(VtBtn, {
      props: { to: { name: 'components-button' }, disabled: true },
      global: { components: { RouterLink: FakeRouterLink } }
    })
    await disabled.find('a.vt-btn').trigger('click')
    expect(navigate).toHaveBeenCalledTimes(1)
  })
})

describe('VtBtn 样式契约（button.css）', () => {
  const css = readFileSync(resolve(process.cwd(), 'packages/ui/src/styles/button.css'), 'utf8')

  it('6 种变体都有样式钩子', () => {
    for (const variant of VARIANTS) {
      expect(css, variant).toContain(`.vt-btn[data-variant='${variant}']`)
    }
  })

  it('全部语义色都有样式钩子（error 与 danger 共用）', () => {
    for (const color of COLORS) {
      expect(css, color).toContain(`.vt-btn[data-color='${color}']`)
    }
  })

  it('default / medium-emphasis 的变体前景拆分，surface 单独成组', () => {
    expect(css).toContain(".vt-btn[data-color='default'] {")
    expect(css).toContain(".vt-btn[data-color='medium-emphasis'] {")
    expect(css).toContain(".vt-btn[data-color='surface'] {")
    expect(css).toContain(".vt-btn[data-color='default'][data-variant='elevated']")
    expect(css).toContain(".vt-btn[data-color='medium-emphasis'][data-variant='flat']")
  })

  it('禁用与加载通过 pointer-events 阻断指针事件，elevated/flat 禁用不再叠加 opacity', () => {
    expect(css).toMatch(/\.vt-btn\[data-disabled\]\s*\{[^}]*pointer-events:\s*none;/s)
    expect(css).toMatch(
      /\.vt-btn\[data-variant='elevated'\]\[data-disabled\]:not\(\[data-loading\]\),\s*\.vt-btn\[data-variant='flat'\]\[data-disabled\]:not\(\[data-loading\]\)\s*\{[^}]*opacity:\s*1;/s
    )
  })

  it('text 变体内边距只覆盖 default / small / large，不压低 x-large', () => {
    expect(css).toContain(".vt-btn[data-variant='text']:not([data-icon])[data-size='default']")
    expect(css).toContain(".vt-btn[data-variant='text']:not([data-icon])[data-size='small']")
    expect(css).toContain(".vt-btn[data-variant='text']:not([data-icon])[data-size='large']")
    expect(css).not.toMatch(
      /\.vt-btn\[data-variant='text'\]:not\(\[data-icon\]\)\s*\{[^}]*padding-inline/s
    )
  })

  it('图标按钮 density 基于基础高度：comfortable 不降、compact 降 8px', () => {
    expect(css).toMatch(
      /\.vt-btn\[data-density='comfortable'\]\[data-icon\]\s*\{\s*--vt-btn-height:\s*var\(--vt-btn-base-height\);/s
    )
    expect(css).toMatch(
      /\.vt-btn\[data-density='compact'\]\[data-icon\]\s*\{[^}]*--vt-btn-height:\s*calc\(var\(--vt-btn-base-height\) - 8px\);/s
    )
  })

  it('五档尺寸、三档密度、图标 / block / 加载 / 禁用状态都有样式钩子', () => {
    for (const size of ['x-small', 'small', 'default', 'large', 'x-large']) {
      expect(css, size).toContain(`.vt-btn[data-size='${size}']`)
    }
    for (const density of ['comfortable', 'compact']) {
      expect(css, density).toContain(`.vt-btn[data-density='${density}']`)
    }
    for (const hook of ['data-icon', 'data-block', 'data-loading', 'data-disabled']) {
      expect(css, hook).toContain(`[${hook}]`)
    }
  })

  it('不再保留旧的 .vt-button 类名', () => {
    expect(css).not.toContain('.vt-button')
    expect(css).not.toContain('data-intent')
  })

  it('不写具体色值，只引用语义令牌', () => {
    const content = css.replace(/\/\*[\s\S]*?\*\//g, '')
    expect(content).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(content).not.toMatch(/\brgba?\(\s*\d/)
  })
})
