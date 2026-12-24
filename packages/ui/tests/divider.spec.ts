import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtDivider } from '../src'

describe('VtDivider（默认皮肤）', () => {
  it('默认渲染 <hr> 分割线：vt-divider 类、divider 部件钩子、role=separator 与水平 aria-orientation', () => {
    const wrapper = mount(VtDivider)
    const root = wrapper.find('.vt-divider')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('HR')
    expect(root.attributes('data-vt-part')).toBe('divider')
    expect(root.attributes('role')).toBe('separator')
    expect(root.attributes('aria-orientation')).toBe('horizontal')
    expect(root.attributes('data-vertical')).toBeUndefined()
    expect(root.attributes('data-inset')).toBeUndefined()
    expect(root.attributes('data-color')).toBeUndefined()
  })

  it('vertical 输出 data-vertical 与 aria-orientation="vertical"', () => {
    const wrapper = mount(VtDivider, { props: { vertical: true } })
    const root = wrapper.find('.vt-divider')
    expect(root.attributes('data-vertical')).toBe('')
    expect(root.attributes('aria-orientation')).toBe('vertical')
  })

  it('inset 输出 data-inset，可与 vertical 组合', () => {
    const horizontal = mount(VtDivider, { props: { inset: true } })
    expect(horizontal.find('.vt-divider').attributes('data-inset')).toBe('')
    expect(horizontal.find('.vt-divider').attributes('data-vertical')).toBeUndefined()

    const vertical = mount(VtDivider, { props: { inset: true, vertical: true } })
    expect(vertical.find('.vt-divider').attributes('data-inset')).toBe('')
    expect(vertical.find('.vt-divider').attributes('data-vertical')).toBe('')
  })

  it('显式 role 优先：role="separator" 仍输出 aria-orientation，其他 role 不输出', () => {
    const separator = mount(VtDivider, { attrs: { role: 'separator' } })
    expect(separator.find('.vt-divider').attributes('role')).toBe('separator')
    expect(separator.find('.vt-divider').attributes('aria-orientation')).toBe('horizontal')

    const presentation = mount(VtDivider, {
      props: { vertical: true },
      attrs: { role: 'presentation' }
    })
    expect(presentation.find('.vt-divider').attributes('role')).toBe('presentation')
    expect(presentation.find('.vt-divider').attributes('aria-orientation')).toBeUndefined()
  })

  it('length / thickness 数字与数字字符串按 px 输出到内联样式', () => {
    const wrapper = mount(VtDivider, { props: { length: 120, thickness: 2 } })
    const el = wrapper.find('.vt-divider').element as HTMLElement
    expect(el.style.width).toBe('120px')
    expect(el.style.borderTopWidth).toBe('2px')
    expect(el.style.height).toBe('')
    expect(el.style.borderRightWidth).toBe('')

    const numericString = mount(VtDivider, { props: { length: '75', thickness: '3' } })
    const numericEl = numericString.find('.vt-divider').element as HTMLElement
    expect(numericEl.style.width).toBe('75px')
    expect(numericEl.style.borderTopWidth).toBe('3px')
  })

  it('vertical 时 length 写 height、thickness 写 border-right-width；非数字字符串原样输出', () => {
    const wrapper = mount(VtDivider, {
      props: { vertical: true, length: '50%', thickness: 'thin' }
    })
    const el = wrapper.find('.vt-divider').element as HTMLElement
    expect(el.style.height).toBe('50%')
    expect(el.style.borderRightWidth).toBe('thin')
    expect(el.style.width).toBe('')
    expect(el.style.borderTopWidth).toBe('')

    const custom = mount(VtDivider, { props: { length: '12rem', thickness: 'medium' } })
    const customEl = custom.find('.vt-divider').element as HTMLElement
    expect(customEl.style.width).toBe('12rem')
    expect(customEl.style.borderTopWidth).toBe('medium')
  })

  it('0 / 空字符串等假值不输出内联样式，未传时也不输出', () => {
    const empty = mount(VtDivider)
    const emptyEl = empty.find('.vt-divider').element as HTMLElement
    expect(emptyEl.getAttribute('style')).toBeNull()

    const zero = mount(VtDivider, { props: { length: 0, thickness: 0 } })
    const zeroEl = zero.find('.vt-divider').element as HTMLElement
    expect(zeroEl.getAttribute('style')).toBeNull()

    const blank = mount(VtDivider, { props: { length: '', thickness: '' } })
    expect((blank.find('.vt-divider').element as HTMLElement).getAttribute('style')).toBeNull()
  })

  it('语义色输出 data-color，交给皮肤令牌着色，不写内联颜色', () => {
    const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const
    for (const color of colors) {
      const wrapper = mount(VtDivider, { props: { color } })
      const el = wrapper.find('.vt-divider').element as HTMLElement
      expect(el.getAttribute('data-color'), color).toBe(color)
      expect(el.style.color, color).toBe('')
    }
  })

  it('任意 CSS 颜色（#hex / rgb() / var()）写内联 color；无法识别的颜色名被忽略', () => {
    const hex = mount(VtDivider, { props: { color: '#ff0000' } })
    const hexEl = hex.find('.vt-divider').element as HTMLElement
    expect(hexEl.getAttribute('data-color')).toBeNull()
    expect(hexEl.style.color).toBe('#ff0000')

    const rgb = mount(VtDivider, { props: { color: 'rgb(1, 2, 3)' } })
    expect((rgb.find('.vt-divider').element as HTMLElement).style.color).toBe('rgb(1, 2, 3)')

    const cssVar = mount(VtDivider, { props: { color: 'var(--vt-color-info)' } })
    expect((cssVar.find('.vt-divider').element as HTMLElement).style.color).toBe(
      'var(--vt-color-info)'
    )

    const unknown = mount(VtDivider, { props: { color: 'not-a-color' } })
    const unknownEl = unknown.find('.vt-divider').element as HTMLElement
    expect(unknownEl.getAttribute('data-color')).toBeNull()
    expect(unknownEl.style.color).toBe('')
  })

  it('color 与 length / thickness 的内联样式共存', () => {
    const wrapper = mount(VtDivider, { props: { color: '#0f0', length: 80, thickness: 4 } })
    const el = wrapper.find('.vt-divider').element as HTMLElement
    expect(el.style.color).toBe('#0f0')
    expect(el.style.width).toBe('80px')
    expect(el.style.borderTopWidth).toBe('4px')
  })

  it('外部 class / style / 其他 attrs 透传，并与内部 length / thickness 样式合并', () => {
    const wrapper = mount(VtDivider, {
      props: { length: 100, thickness: 2 },
      attrs: { class: 'my-divider', style: 'max-width: 320px', 'data-testid': 'divider', id: 'd1' }
    })
    const root = wrapper.find('.vt-divider')
    expect(root.classes()).toContain('my-divider')
    expect(root.attributes('data-testid')).toBe('divider')
    expect(root.attributes('id')).toBe('d1')
    const el = root.element as HTMLElement
    expect(el.style.width).toBe('100px')
    expect(el.style.borderTopWidth).toBe('2px')
    expect(el.style.maxWidth).toBe('320px')
  })

  it('外部 style 与内部样式冲突时以外部为准（与 Vuetify 合并顺序一致）', () => {
    const wrapper = mount(VtDivider, {
      props: { length: 100 },
      attrs: { style: 'width: 200px' }
    })
    expect((wrapper.find('.vt-divider').element as HTMLElement).style.width).toBe('200px')
  })
})

describe('VtDivider 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('水平与垂直分割线均通过 axe 检查', async () => {
    const wrapper = mount(
      {
        render: () => h('div', [h(VtDivider), h(VtDivider, { vertical: true })])
      },
      { attachTo: document.body }
    )
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 输出 role / aria-orientation / data 钩子与内联样式，客户端 hydrate 无 mismatch', async () => {
    const App = {
      render: () =>
        h(VtDivider, {
          vertical: true,
          inset: true,
          color: 'primary',
          length: 120,
          thickness: 2
        })
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-divider')
    expect(html).toContain('data-vt-part="divider"')
    expect(html).toContain('data-vertical')
    expect(html).toContain('data-inset')
    expect(html).toContain('data-color="primary"')
    expect(html).toContain('role="separator"')
    expect(html).toContain('aria-orientation="vertical"')
    expect(html).toContain('height:120px')
    expect(html).toContain('border-right-width:2px')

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

describe('divider.css 令牌规范', () => {
  const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
  const dividerCss = readFileSync(resolve(stylesDir, 'divider.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  )
  const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')

  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(dividerCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(dividerCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...dividerCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBe(7)
    for (const name of used) {
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('几何与 Vuetify VDivider / 管理后台模板 $border-opacity 一致：细线、12% 不透明度、可继承的过渡', () => {
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*display:\s*block/s)
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*flex:\s*1 1 100%/s)
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*height:\s*0/s)
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*max-height:\s*0/s)
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*opacity:\s*0\.12/s)
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*border-style:\s*solid/s)
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*border-width:\s*thin 0 0 0/s)
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*border-color:\s*currentColor/s)
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*transition:\s*inherit/s)
    // 组件库不带全局 reset，<hr> 的 UA 外边距需要在组件内清零
    expect(dividerCss).toMatch(/\.vt-divider\s*\{[^}]*margin:\s*0/s)
  })

  it('垂直分割线：右侧细线、inline-flex、拉伸对齐与 -1px 补偿', () => {
    expect(dividerCss).toMatch(/\.vt-divider\[data-vertical\]\s*\{[^}]*align-self:\s*stretch/s)
    expect(dividerCss).toMatch(/\.vt-divider\[data-vertical\]\s*\{[^}]*border-width:\s*0 thin 0 0/s)
    expect(dividerCss).toMatch(/\.vt-divider\[data-vertical\]\s*\{[^}]*display:\s*inline-flex/s)
    expect(dividerCss).toMatch(/\.vt-divider\[data-vertical\]\s*\{[^}]*height:\s*auto/s)
    expect(dividerCss).toMatch(/\.vt-divider\[data-vertical\]\s*\{[^}]*margin-left:\s*-1px/s)
    expect(dividerCss).toMatch(/\.vt-divider\[data-vertical\]\s*\{[^}]*max-height:\s*100%/s)
    expect(dividerCss).toMatch(/\.vt-divider\[data-vertical\]\s*\{[^}]*max-width:\s*0/s)
    expect(dividerCss).toMatch(
      /\.vt-divider\[data-vertical\]\s*\{[^}]*vertical-align:\s*text-bottom/s
    )
    expect(dividerCss).toMatch(/\.vt-divider\[data-vertical\]\s*\{[^}]*width:\s*0/s)
  })

  it('inset：水平左侧缩进 72px；垂直上下各 8px 并扣减高度', () => {
    expect(dividerCss).toMatch(
      /\.vt-divider\[data-inset\]:not\(\[data-vertical\]\)\s*\{[^}]*max-width:\s*calc\(100% - 72px\)/s
    )
    expect(dividerCss).toMatch(
      /\.vt-divider\[data-inset\]:not\(\[data-vertical\]\)\s*\{[^}]*margin-inline-start:\s*72px/s
    )
    expect(dividerCss).toMatch(
      /\.vt-divider\[data-inset\]\[data-vertical\]\s*\{[^}]*margin-block:\s*8px/s
    )
    expect(dividerCss).toMatch(
      /\.vt-divider\[data-inset\]\[data-vertical\]\s*\{[^}]*max-height:\s*calc\(100% - 16px\)/s
    )
  })

  it('语义色通过 --vt-color-* 令牌映射到 color（边框跟随 currentColor）', () => {
    for (const color of ['primary', 'secondary', 'success', 'info', 'warning', 'danger']) {
      expect(dividerCss).toMatch(
        new RegExp(
          `\\.vt-divider\\[data-color=['"]${color}['"]\\]\\s*\\{\\s*color:\\s*var\\(--vt-color-${color}\\);?\\s*\\}`
        )
      )
    }
  })
})
