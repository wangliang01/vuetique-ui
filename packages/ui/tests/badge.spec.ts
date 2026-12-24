import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtBadge } from '../src'

const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
const badgeCss = readFileSync(resolve(stylesDir, 'badge.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
)
const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
const indexCss = readFileSync(resolve(stylesDir, 'index.css'), 'utf8')

describe('VtBadge 结构与内容（默认皮肤）', () => {
  it('默认根元素、wrapper 与 badge 结构，默认插槽内容被包裹在 wrapper 内且位于徽标之前', () => {
    const wrapper = mount(VtBadge, {
      props: { content: '5' },
      slots: { default: () => h('span', { class: 'anchor' }, '消息') }
    })

    const root = wrapper.find('.vt-badge')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('data-vt-part')).toBe('badge')
    // 默认主题默认值：VBadge 默认 color 为 primary
    expect(root.attributes('data-color')).toBe('primary')

    const wrapperEl = root.find('.vt-badge__wrapper')
    expect(wrapperEl.exists()).toBe(true)
    expect(wrapperEl.attributes('data-vt-part')).toBe('badge-wrapper')
    expect(wrapperEl.find('.anchor').text()).toBe('消息')

    const badge = wrapperEl.find('.vt-badge__badge')
    expect(badge.exists()).toBe(true)
    expect(badge.attributes('data-vt-part')).toBe('badge-indicator')
    expect(badge.element.tagName).toBe('SPAN')
    expect(badge.text()).toBe('5')

    const html = wrapperEl.html()
    expect(html.indexOf('anchor')).toBeLessThan(html.indexOf('vt-badge__badge'))
  })

  it('徽标默认输出 Vuetify 风格的 status 实时区域属性；根元素不带这些角色', () => {
    const wrapper = mount(VtBadge, { props: { content: '3' } })
    const badge = wrapper.find('.vt-badge__badge')
    expect(badge.attributes('role')).toBe('status')
    expect(badge.attributes('aria-live')).toBe('polite')
    expect(badge.attributes('aria-atomic')).toBe('true')
    expect(badge.attributes('aria-label')).toBe('Badge')

    const root = wrapper.find('.vt-badge')
    expect(root.attributes('role')).toBeUndefined()
    expect(root.attributes('aria-live')).toBeUndefined()
    expect(root.attributes('aria-label')).toBeUndefined()
  })

  it('content 支持文本、数字与 0；未传时徽标为空', () => {
    expect(
      mount(VtBadge, { props: { content: 'NEW' } })
        .find('.vt-badge__badge')
        .text()
    ).toBe('NEW')
    expect(
      mount(VtBadge, { props: { content: 12 } })
        .find('.vt-badge__badge')
        .text()
    ).toBe('12')
    expect(
      mount(VtBadge, { props: { content: 0 } })
        .find('.vt-badge__badge')
        .text()
    ).toBe('0')
    expect(
      mount(VtBadge, { props: { content: '0' } })
        .find('.vt-badge__badge')
        .text()
    ).toBe('0')
    expect(mount(VtBadge).find('.vt-badge__badge').text()).toBe('')
  })

  it('默认插槽支持多个节点，全部位于 wrapper 内、徽标之前', () => {
    const wrapper = mount(VtBadge, {
      props: { content: '9' },
      slots: {
        default: () => [
          h('button', { type: 'button', class: 'first' }, '通知'),
          h('span', { class: 'second' }, '辅助')
        ]
      }
    })
    const wrapperEl = wrapper.find('.vt-badge__wrapper')
    expect(wrapperEl.find('.first').text()).toBe('通知')
    expect(wrapperEl.find('.second').text()).toBe('辅助')
    expect(wrapperEl.find('.vt-badge__badge').text()).toBe('9')
  })

  it('badge 插槽替换徽标内容；优先级为 dot > badge 插槽 > icon > content', () => {
    const slot = mount(VtBadge, {
      props: { content: '5', icon: 'tabler-lock-open' },
      slots: { badge: () => h('span', { class: 'slot-badge' }, '★') }
    })
    const badge = slot.find('.vt-badge__badge')
    expect(badge.find('.slot-badge').text()).toBe('★')
    expect(badge.find('.vt-icon').exists()).toBe(false)
    expect(badge.text()).toBe('★')

    const dot = mount(VtBadge, {
      props: { dot: true, content: '5', icon: 'tabler-lock-open' },
      slots: { badge: () => h('span', { class: 'slot-badge' }, '★') }
    })
    expect(dot.find('.vt-badge__badge').text()).toBe('')
    expect(dot.find('.slot-badge').exists()).toBe(false)
    expect(dot.find('.vt-icon').exists()).toBe(false)
  })

  it('icon 经 VtIcon 渲染真实离线 SVG，并优先于 content', () => {
    const wrapper = mount(VtBadge, {
      props: { icon: 'tabler-lock-open', content: '5' }
    })
    const badge = wrapper.find('.vt-badge__badge')
    const icon = badge.find('.vt-icon')
    expect(icon.exists()).toBe(true)
    expect(icon.attributes('data-vt-part')).toBe('icon')
    expect(icon.find('svg').exists()).toBe(true)
    expect(icon.attributes('aria-hidden')).toBe('true')
    expect(badge.text()).toBe('')
  })

  it('布尔钩子 data-dot / data-inline / data-bordered 存在即生效，未传时不输出', () => {
    const normal = mount(VtBadge)
    const normalRoot = normal.find('.vt-badge')
    expect(normalRoot.attributes('data-dot')).toBeUndefined()
    expect(normalRoot.attributes('data-inline')).toBeUndefined()
    expect(normalRoot.attributes('data-bordered')).toBeUndefined()

    const all = mount(VtBadge, { props: { dot: true, inline: true, bordered: true } })
    const allRoot = all.find('.vt-badge')
    expect(allRoot.attributes('data-dot')).toBe('')
    expect(allRoot.attributes('data-inline')).toBe('')
    expect(allRoot.attributes('data-bordered')).toBe('')
  })

  it('dot 隐藏内容与图标', () => {
    const wrapper = mount(VtBadge, { props: { dot: true, content: '5' } })
    expect(wrapper.find('.vt-badge__badge').text()).toBe('')
  })

  it('外部 class / style / data-* 落在根元素；aria-* / role / title 落到徽标上（与 Vuetify 一致）', () => {
    const wrapper = mount(VtBadge, {
      props: { content: '9' },
      attrs: {
        class: 'me-2',
        style: 'margin-top: 4px',
        'data-testid': 'badge',
        'aria-label': '未读消息',
        title: '未读消息'
      }
    })
    const root = wrapper.find('.vt-badge')
    expect(root.classes()).toContain('me-2')
    expect(root.attributes('data-testid')).toBe('badge')
    expect(root.attributes('aria-label')).toBeUndefined()
    expect((root.element as HTMLElement).style.marginTop).toBe('4px')

    const badge = wrapper.find('.vt-badge__badge')
    expect(badge.attributes('aria-label')).toBe('未读消息')
    expect(badge.attributes('title')).toBe('未读消息')
  })
})

describe('VtBadge 定位（location 与 offset）', () => {
  function badgeStyle(props: Record<string, unknown>): CSSStyleDeclaration {
    return (mount(VtBadge, { props }).find('.vt-badge__badge').element as HTMLElement).style
  }

  it('默认 location 为 top end：非 dot 基准 12px，dot 基准 8px', () => {
    const normal = badgeStyle({ content: '1' })
    expect(normal.bottom).toBe('calc(100% - 12px)')
    expect(normal.left).toBe('calc(100% - 12px)')
    expect(normal.top).toBe('')
    expect(normal.right).toBe('')

    const dot = badgeStyle({ dot: true })
    expect(dot.bottom).toBe('calc(100% - 8px)')
    expect(dot.left).toBe('calc(100% - 8px)')
  })

  it('offsetX / offsetY 支持数字与数字字符串，叠加在基准值上', () => {
    const numbers = badgeStyle({ content: '1', offsetX: 5, offsetY: -1 })
    expect(numbers.bottom).toBe('calc(100% - 11px)')
    expect(numbers.left).toBe('calc(100% - 17px)')

    const strings = badgeStyle({ content: '1', offsetX: '5', offsetY: '-1' })
    expect(strings.bottom).toBe('calc(100% - 11px)')
    expect(strings.left).toBe('calc(100% - 17px)')
  })

  it('offset 数组 [x, y] 等价于 offsetX / offsetY，显式 offsetX / offsetY 优先', () => {
    const array = badgeStyle({ content: '1', offset: [5, -1] })
    expect(array.bottom).toBe('calc(100% - 11px)')
    expect(array.left).toBe('calc(100% - 17px)')

    const mixed = badgeStyle({ content: '1', offset: [5, -1], offsetX: 2, offsetY: 3 })
    expect(mixed.bottom).toBe('calc(100% - 15px)')
    expect(mixed.left).toBe('calc(100% - 14px)')
  })

  it('location 支持四角与 start / end 逻辑写法', () => {
    const bottomRight = badgeStyle({
      dot: true,
      location: 'bottom right',
      offsetX: 1,
      offsetY: 2
    })
    expect(bottomRight.top).toBe('calc(100% - 10px)')
    expect(bottomRight.left).toBe('calc(100% - 9px)')

    const bottomStart = badgeStyle({ content: '1', location: 'bottom start' })
    expect(bottomStart.top).toBe('calc(100% - 12px)')
    expect(bottomStart.right).toBe('calc(100% - 12px)')

    const endTop = badgeStyle({ content: '1', location: 'end top' })
    expect(endTop.left).toBe('calc(100% - 12px)')
    expect(endTop.bottom).toBe('calc(100% - 12px)')
  })

  it('location 单轴或 center 时使用 50% 居中与对应 transform', () => {
    const top = badgeStyle({ content: '1', location: 'top' })
    expect(top.bottom).toBe('calc(100% - 12px)')
    expect(top.left).toBe('50%')
    expect(top.transform).toBe('translateX(-50%)')

    const startCenter = badgeStyle({ dot: true, location: 'start center', offsetX: 2 })
    expect(startCenter.right).toBe('calc(100% - 10px)')
    expect(startCenter.top).toBe('50%')
    expect(startCenter.transform).toBe('translateY(-50%)')

    const center = badgeStyle({ content: '1', location: 'center' })
    expect(center.top).toBe('50%')
    expect(center.left).toBe('50%')
    expect(center.transform).toBe('translate(-50%, -50%)')
  })

  it('location 为空字符串时不输出定位样式；inline 忽略 location 与 offset', () => {
    const noLocation = mount(VtBadge, { props: { content: '1', location: '' } })
    expect(noLocation.find('.vt-badge__badge').attributes('style')).toBeUndefined()

    const inline = mount(VtBadge, {
      props: { inline: true, content: '1', location: 'bottom right', offsetX: 5, offsetY: 5 }
    })
    const el = inline.find('.vt-badge__badge').element as HTMLElement
    expect(el.style.top).toBe('')
    expect(el.style.right).toBe('')
    expect(el.style.bottom).toBe('')
    expect(el.style.left).toBe('')
    expect(el.style.transform).toBe('')
  })
})

describe('VtBadge 颜色', () => {
  it('语义色写入 data-color，由皮肤令牌着色，不在内联样式中写色值', () => {
    for (const color of ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']) {
      const wrapper = mount(VtBadge, { props: { color } })
      const badge = wrapper.find('.vt-badge__badge')
      expect(wrapper.find('.vt-badge').attributes('data-color'), color).toBe(color)
      const el = badge.element as HTMLElement
      expect(el.style.backgroundColor, color).toBe('')
      expect(el.style.color, color).toBe('')
    }
  })

  it('默认 color 为 primary（默认主题默认值）', () => {
    const wrapper = mount(VtBadge, { props: { content: '1' } })
    expect(wrapper.find('.vt-badge').attributes('data-color')).toBe('primary')
  })

  it('自定义不透明 CSS 颜色作为背景，并按 getForeground 选择黑 / 白前景', () => {
    const dark = mount(VtBadge, { props: { color: '#3B5998' } })
    const darkBadge = dark.find('.vt-badge__badge')
    expect(dark.find('.vt-badge').attributes('data-color')).toBeUndefined()
    const darkEl = darkBadge.element as HTMLElement
    expect(darkEl.style.backgroundColor).toBe('#3B5998')
    expect(darkEl.style.color).toBe('#ffffff')

    const light = mount(VtBadge, { props: { color: '#fafafa' } })
    const lightEl = light.find('.vt-badge__badge').element as HTMLElement
    expect(lightEl.style.backgroundColor).toBe('#fafafa')
    expect(lightEl.style.color).toBe('#000000')
  })

  it('透明 / 无法解析前景的 CSS 颜色只应用背景，前景沿用当前文字色', () => {
    for (const color of ['rgba(47, 43, 61, 0.06)', 'var(--vt-color-info)']) {
      const wrapper = mount(VtBadge, { props: { color } })
      const el = wrapper.find('.vt-badge__badge').element as HTMLElement
      expect(el.style.backgroundColor, color).toBe(color)
      expect(el.style.color, color).toBe('')
    }
    // hsl 由共享 getForeground 解析出前景色
    const hsl = mount(VtBadge, { props: { color: 'hsl(210, 90%, 50%)' } })
    const hslEl = hsl.find('.vt-badge__badge').element as HTMLElement
    expect(hslEl.style.backgroundColor).toBe('hsl(210, 90%, 50%)')
    expect(hslEl.style.color).toBe('#ffffff')
  })

  it('未知颜色名与空字符串被忽略，不输出 data-color 或内联颜色', () => {
    for (const color of ['not-a-color', '']) {
      const wrapper = mount(VtBadge, { props: { color } })
      const el = wrapper.find('.vt-badge__badge').element as HTMLElement
      expect(wrapper.find('.vt-badge').attributes('data-color'), color).toBeUndefined()
      expect(el.style.backgroundColor, color).toBe('')
      expect(el.style.color, color).toBe('')
    }
  })
})

describe('VtBadge 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('包裹按钮的徽标通过 axe 无障碍检查', async () => {
    const wrapper = mount(VtBadge, {
      props: { content: 5, color: 'success' },
      slots: { default: () => h('button', { type: 'button' }, '通知') },
      attachTo: document.body
    })
    expect(await axe(wrapper.find('.vt-badge').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 渲染输出徽标结构、属性与定位样式，客户端 hydrate 无 mismatch 警告', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const App = {
      render: () =>
        h('div', [
          h(VtBadge, { content: 5 }, () => h('button', { type: 'button' }, '通知')),
          h(
            VtBadge,
            {
              dot: true,
              bordered: true,
              color: 'success',
              location: 'bottom right',
              offsetX: 3,
              offsetY: 3
            },
            () => h('span', '头像')
          ),
          h(VtBadge, { inline: true, icon: 'tabler-lock-open', color: 'info' })
        ])
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-badge')
    expect(html).toContain('vt-badge__wrapper')
    expect(html).toContain('vt-badge__badge')
    expect(html).toContain('data-color="primary"')
    expect(html).toContain('role="status"')
    expect(html).toContain('aria-label="Badge"')
    expect(html).toContain('calc(100% - 12px)')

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
    errorSpy.mockRestore()
    expect(warns).toEqual([])
  })
})

describe('badge.css 令牌规范', () => {
  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(badgeCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(badgeCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...badgeCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-badge-')) continue // 组件局部变量
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('styles/index.css 引入 badge.css', () => {
    expect(indexCss).toContain("@import './badge.css';")
  })

  it('还原 默认主题徽标尺寸、圆角与基础布局', () => {
    expect(badgeCss).toMatch(/\.vt-badge\s*\{[^}]*display:\s*inline-block/s)
    expect(badgeCss).toMatch(/\.vt-badge\s*\{[^}]*line-height:\s*1;/s)
    expect(badgeCss).toMatch(/\.vt-badge__wrapper\s*\{[^}]*display:\s*flex/s)
    expect(badgeCss).toMatch(/\.vt-badge__wrapper\s*\{[^}]*position:\s*relative/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*display:\s*flex/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*align-items:\s*center/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*justify-content:\s*center/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*box-sizing:\s*border-box/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*height:\s*1\.5rem/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*min-width:\s*24px/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*padding:\s*4px 6px/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*font-size:\s*var\(--vt-font-size-sm\)/s)
    expect(badgeCss).toMatch(
      /\.vt-badge__badge\s*\{[^}]*font-weight:\s*var\(--vt-font-weight-medium\)/s
    )
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*border-radius:\s*12px/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*position:\s*absolute/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s*\{[^}]*white-space:\s*nowrap/s)
    expect(badgeCss).toMatch(
      /\.vt-badge__badge\s*\{[^}]*transition:\s*0\.225s cubic-bezier\(0\.4,\s*0,\s*0\.2,\s*1\)/s
    )
  })

  it('dot 为 8px 圆点（默认主题覆盖），inline 改为行内相对定位', () => {
    expect(badgeCss).toMatch(/\.vt-badge\[data-dot\]\s+\.vt-badge__badge\s*\{[^}]*width:\s*8px/s)
    expect(badgeCss).toMatch(/\.vt-badge\[data-dot\]\s+\.vt-badge__badge\s*\{[^}]*height:\s*8px/s)
    expect(badgeCss).toMatch(/\.vt-badge\[data-dot\]\s+\.vt-badge__badge\s*\{[^}]*min-width:\s*0/s)
    expect(badgeCss).toMatch(/\.vt-badge\[data-dot\]\s+\.vt-badge__badge\s*\{[^}]*padding:\s*0/s)
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-dot\]\s+\.vt-badge__badge\s*\{[^}]*border-radius:\s*4\.5px/s
    )
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-inline\]\s+\.vt-badge__badge\s*\{[^}]*position:\s*relative/s
    )
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-inline\]\s+\.vt-badge__badge\s*\{[^}]*vertical-align:\s*middle/s
    )
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-inline\]\s+\.vt-badge__wrapper\s*\{[^}]*display:\s*inline-flex/s
    )
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-inline\]\s+\.vt-badge__wrapper\s*\{[^}]*margin:\s*0 4px/s
    )
  })

  it('bordered 用 surface 色描边：dot 缩放 1.5，非 dot 缩放 1.05（默认主题覆盖）', () => {
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-bordered\]\s+\.vt-badge__badge::after\s*\{[^}]*border-radius:\s*inherit/s
    )
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-bordered\]\s+\.vt-badge__badge::after\s*\{[^}]*border:\s*2px solid var\(--vt-color-surface\)/s
    )
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-bordered\]\s+\.vt-badge__badge::after\s*\{[^}]*transform:\s*scale\(1\.5\)/s
    )
    expect(badgeCss).toMatch(
      /\.vt-badge\[data-bordered\]:not\(\[data-dot\]\)\s+\.vt-badge__badge::after\s*\{[^}]*transform:\s*scale\(1\.05\)/s
    )
  })

  it('徽标内图标使用 默认主题字号 0.9375rem 与负外边距', () => {
    expect(badgeCss).toMatch(
      /\.vt-badge__badge\s+\.vt-icon\s*\{[^}]*font-size:\s*var\(--vt-font-size-md\)/s
    )
    expect(badgeCss).toMatch(/\.vt-badge__badge\s+\.vt-icon\s*\{[^}]*margin:\s*0 -2px/s)
    expect(badgeCss).toMatch(/\.vt-badge__badge\s+\.vt-icon\s*\{[^}]*color:\s*inherit/s)
  })

  it('语义色映射到 --vt-color-* / --vt-color-on-* 令牌，error 与 danger 共用 danger 令牌', () => {
    const mapping: Array<[string, string]> = [
      ['primary', 'primary'],
      ['secondary', 'secondary'],
      ['success', 'success'],
      ['info', 'info'],
      ['warning', 'warning'],
      ['danger', 'danger'],
      ['error', 'danger']
    ]
    for (const [color, token] of mapping) {
      expect(badgeCss, color).toMatch(
        new RegExp(
          `\\.vt-badge\\[data-color='${color}'\\][^{]*\\{[^}]*--vt-badge-bg:\\s*var\\(--vt-color-${token}\\)`,
          's'
        )
      )
      expect(badgeCss, color).toMatch(
        new RegExp(
          `\\.vt-badge\\[data-color='${color}'\\][^{]*\\{[^}]*--vt-badge-fg:\\s*var\\(--vt-color-on-${token}\\)`,
          's'
        )
      )
    }
  })

  it('尊重 prefers-reduced-motion', () => {
    expect(badgeCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.vt-badge__badge\s*\{[^}]*transition:\s*none/s
    )
  })
})
