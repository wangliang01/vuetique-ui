import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtAlert, VtAlertTitle, VtIcon } from '../src'
import { defaultIcons } from '../src/icons'

const TYPES = ['success', 'info', 'warning', 'error'] as const
const VARIANTS = ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain'] as const
const DENSITIES = ['default', 'comfortable', 'compact'] as const

function expectedIconHtml(icon: string): string {
  return mount(VtIcon, { props: { icon } }).find('svg').html()
}

describe('VtAlert 根元素与默认属性（默认皮肤）', () => {
  it('根元素输出 vt-alert、role="alert" 与默认钩子（flat / comfortable / elevation 0）', () => {
    const wrapper = mount(VtAlert, { slots: { default: () => '内容' } })
    const root = wrapper.find('.vt-alert')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('data-vt-part')).toBe('alert')
    expect(root.attributes('role')).toBe('alert')
    expect(root.attributes('data-variant')).toBe('flat')
    expect(root.attributes('data-density')).toBe('comfortable')
    expect(root.attributes('data-elevation')).toBe('0')
    expect(root.attributes('data-type')).toBeUndefined()
    expect(root.attributes('data-color')).toBeUndefined()
    expect(root.text()).toContain('内容')

    const content = root.find('.vt-alert__content')
    expect(content.exists()).toBe(true)
    expect(content.attributes('data-vt-part')).toBe('alert-content')
    expect(root.find('.vt-alert__prepend').exists()).toBe(false)
    expect(root.find('.vt-alert__close').exists()).toBe(false)
    expect(root.find('.vt-alert__underlay').attributes('aria-hidden')).toBe('true')
  })

  it('外部 class / style / 属性透传，外部 role 可覆盖默认 alert', () => {
    const wrapper = mount(VtAlert, {
      props: { elevation: 4 },
      attrs: {
        class: 'mb-4',
        style: 'max-width: 320px',
        'data-testid': 'alert',
        id: 'tip',
        role: 'status'
      }
    })
    const root = wrapper.find('.vt-alert')
    expect(root.classes()).toContain('mb-4')
    expect(root.attributes('data-testid')).toBe('alert')
    expect(root.attributes('id')).toBe('tip')
    expect(root.attributes('role')).toBe('status')
    const el = root.element as HTMLElement
    expect(el.style.maxWidth).toBe('320px')
    expect(el.style.getPropertyValue('--vt-alert-elevation')).toBe('var(--vt-elevation-4)')
  })
})

describe('VtAlert type 与默认图标', () => {
  it('type 四档默认渲染对应离线图标与语义色（data-type / data-color）', () => {
    for (const type of TYPES) {
      const wrapper = mount(VtAlert, { props: { type }, slots: { default: () => type } })
      const root = wrapper.find('.vt-alert')
      expect(root.attributes('data-type'), type).toBe(type)
      expect(root.attributes('data-color'), type).toBe(type)

      const prepend = root.find('.vt-alert__prepend')
      expect(prepend.exists(), type).toBe(true)
      expect(prepend.attributes('data-vt-part')).toBe('alert-prepend')
      const icon = prepend.find('.vt-icon.vt-alert__icon')
      expect(icon.exists(), type).toBe(true)
      const svg = icon.find('svg')
      expect(svg.exists(), type).toBe(true)
      expect(svg.html(), type).toBe(expectedIconHtml(defaultIcons[type]))

      // 语义色由 CSS 令牌映射，不写内联色
      const el = root.element as HTMLElement
      expect(el.style.backgroundColor, type).toBe('')
      expect(el.style.color, type).toBe('')
    }
  })

  it('默认图标映射对齐 管理后台模板 icons（success / info / warning / error）', () => {
    expect(defaultIcons.success).toBe('tabler-circle-check')
    expect(defaultIcons.info).toBe('tabler-info-circle')
    expect(defaultIcons.warning).toBe('tabler-alert-triangle')
    expect(defaultIcons.error).toBe('tabler-alert-circle')
  })

  it('color 覆盖 type 的语义色，默认图标仍来自 type', () => {
    const wrapper = mount(VtAlert, { props: { type: 'error', color: 'primary' } })
    const root = wrapper.find('.vt-alert')
    expect(root.attributes('data-type')).toBe('error')
    expect(root.attributes('data-color')).toBe('primary')
    expect(root.find('.vt-alert__prepend svg').html()).toBe(expectedIconHtml(defaultIcons.error))
  })
})

describe('VtAlert icon', () => {
  it('icon=false 隐藏 type 默认图标', () => {
    const wrapper = mount(VtAlert, { props: { type: 'info', icon: false } })
    expect(wrapper.find('.vt-alert').attributes('data-color')).toBe('info')
    expect(wrapper.find('.vt-alert__prepend').exists()).toBe(false)
    expect(wrapper.find('.vt-icon').exists()).toBe(false)
  })

  it('自定义 icon 覆盖 type 默认图标；不传 type 时也可单独使用', () => {
    const custom = mount(VtAlert, { props: { type: 'info', icon: 'tabler-bell' } })
    expect(custom.find('.vt-alert__prepend svg').html()).toBe(expectedIconHtml('tabler-bell'))

    const noType = mount(VtAlert, { props: { icon: 'tabler-bell' } })
    expect(noType.find('.vt-alert').attributes('data-color')).toBeUndefined()
    expect(noType.find('.vt-alert__prepend svg').html()).toBe(expectedIconHtml('tabler-bell'))
  })

  it('既无 type 也无 icon 时不渲染 prepend 区域', () => {
    const wrapper = mount(VtAlert, { props: { color: 'primary' } })
    expect(wrapper.find('.vt-alert__prepend').exists()).toBe(false)
  })
})

describe('VtAlert variant 与 elevation', () => {
  it('variant 默认 flat，六种变体映射到 data-variant', () => {
    expect(mount(VtAlert).find('.vt-alert').attributes('data-variant')).toBe('flat')
    for (const variant of VARIANTS) {
      expect(
        mount(VtAlert, { props: { variant } }).find('.vt-alert').attributes('data-variant'),
        variant
      ).toBe(variant)
    }
  })

  it('elevation：elevated 默认 1，其余默认 0；显式 0–24 覆盖；非法值回退', () => {
    const flat = mount(VtAlert)
    expect(flat.find('.vt-alert').attributes('data-elevation')).toBe('0')
    expect(flat.find('.vt-alert').element.style.getPropertyValue('--vt-alert-elevation')).toBe(
      'none'
    )

    const elevated = mount(VtAlert, { props: { variant: 'elevated' } })
    expect(elevated.find('.vt-alert').attributes('data-elevation')).toBe('1')
    expect(elevated.find('.vt-alert').element.style.getPropertyValue('--vt-alert-elevation')).toBe(
      'var(--vt-elevation-1)'
    )

    const explicit = mount(VtAlert, { props: { elevation: 5 } })
    expect(explicit.find('.vt-alert').attributes('data-elevation')).toBe('5')
    expect(explicit.find('.vt-alert').element.style.getPropertyValue('--vt-alert-elevation')).toBe(
      'var(--vt-elevation-5)'
    )

    const zero = mount(VtAlert, { props: { variant: 'elevated', elevation: 0 } })
    expect(zero.find('.vt-alert').attributes('data-elevation')).toBe('0')
    expect(zero.find('.vt-alert').element.style.getPropertyValue('--vt-alert-elevation')).toBe(
      'none'
    )

    const asString = mount(VtAlert, { props: { elevation: '12' } })
    expect(asString.find('.vt-alert').attributes('data-elevation')).toBe('12')

    const invalid = mount(VtAlert, { props: { variant: 'elevated', elevation: 25 } })
    expect(invalid.find('.vt-alert').attributes('data-elevation')).toBe('1')

    const negative = mount(VtAlert, { props: { elevation: -1 } })
    expect(negative.find('.vt-alert').attributes('data-elevation')).toBe('0')
  })
})

describe('VtAlert density', () => {
  it('density 三档映射 data-density，默认 comfortable（默认主题默认值）', () => {
    expect(mount(VtAlert).find('.vt-alert').attributes('data-density')).toBe('comfortable')
    for (const density of DENSITIES) {
      expect(
        mount(VtAlert, { props: { density } }).find('.vt-alert').attributes('data-density'),
        density
      ).toBe(density)
    }
  })
})

describe('VtAlert closable 与关闭事件', () => {
  it('closable 渲染内置关闭按钮（type=button、默认 aria-label、关闭图标）；非 closable 不渲染', () => {
    expect(mount(VtAlert).find('.vt-alert__close').exists()).toBe(false)

    const wrapper = mount(VtAlert, {
      props: { closable: true },
      slots: { default: () => '可关闭' }
    })
    const close = wrapper.find('.vt-alert__close')
    expect(close.exists()).toBe(true)
    expect(close.attributes('data-vt-part')).toBe('alert-close')
    const button = close.find('button.vt-alert__close-btn')
    expect(button.exists()).toBe(true)
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-label')).toBe('关闭')
    expect(button.find('svg').html()).toBe(expectedIconHtml(defaultIcons.close))

    const labeled = mount(VtAlert, { props: { closable: true, closeLabel: 'Close Alert' } })
    expect(labeled.find('.vt-alert__close-btn').attributes('aria-label')).toBe('Close Alert')
  })

  it('非受控：点击关闭按钮隐藏自身，并触发 update:modelValue 与 click:close', async () => {
    const onClose = vi.fn()
    const onUpdate = vi.fn()
    const wrapper = mount(VtAlert, {
      props: { closable: true, 'onClick:close': onClose, 'onUpdate:modelValue': onUpdate },
      slots: { default: () => '可关闭' }
    })
    await wrapper.find('.vt-alert__close-btn').trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(false)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose.mock.calls[0][0]).toBeInstanceOf(MouseEvent)
    expect(wrapper.find('.vt-alert').exists()).toBe(false)
  })

  it('受控 v-model：关闭只通知不自行隐藏；modelValue=false 时不渲染', async () => {
    const onUpdate = vi.fn()
    const onClose = vi.fn()
    const wrapper = mount(VtAlert, {
      props: {
        closable: true,
        modelValue: true,
        'onUpdate:modelValue': onUpdate,
        'onClick:close': onClose
      }
    })
    await wrapper.find('.vt-alert__close-btn').trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(false)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.vt-alert').exists()).toBe(true)

    await wrapper.setProps({ modelValue: false })
    expect(wrapper.find('.vt-alert').exists()).toBe(false)
  })
})

describe('VtAlert title / text 与 VtAlertTitle', () => {
  it('title / text 属性渲染 VtAlertTitle 与正文，顺序为 title → text → 默认插槽', () => {
    const wrapper = mount(VtAlert, {
      props: { title: '标题', text: '正文' },
      slots: { default: () => h('span', { class: 'extra' }, '附加') }
    })
    const content = wrapper.find('.vt-alert__content')
    const title = content.find('.vt-alert-title')
    expect(title.exists()).toBe(true)
    expect(title.attributes('data-vt-part')).toBe('alert-title')
    expect(title.text()).toBe('标题')
    expect(content.text()).toContain('正文')
    expect(content.find('.extra').text()).toBe('附加')
    const html = content.html()
    expect(html.indexOf('标题')).toBeLessThan(html.indexOf('正文'))
    expect(html.indexOf('正文')).toBeLessThan(html.indexOf('附加'))
  })

  it('title / text 插槽覆盖同名属性', () => {
    const wrapper = mount(VtAlert, {
      props: { title: '属性标题', text: '属性正文' },
      slots: {
        title: () => h('strong', { class: 'slot-title' }, '插槽标题'),
        text: () => h('p', { class: 'slot-text' }, '插槽正文')
      }
    })
    expect(wrapper.find('.vt-alert-title .slot-title').text()).toBe('插槽标题')
    expect(wrapper.find('.vt-alert__content .slot-text').text()).toBe('插槽正文')
    const text = wrapper.find('.vt-alert__content').text()
    expect(text).not.toContain('属性标题')
    expect(text).not.toContain('属性正文')
  })

  it('仅 title 或仅 text 时不渲染多余结构', () => {
    const titleOnly = mount(VtAlert, { props: { title: '仅标题' } })
    expect(titleOnly.find('.vt-alert-title').text()).toBe('仅标题')
    expect(titleOnly.find('.vt-alert__content').text()).toBe('仅标题')

    const textOnly = mount(VtAlert, { props: { text: '仅正文' } })
    expect(textOnly.find('.vt-alert-title').exists()).toBe(false)
    expect(textOnly.find('.vt-alert__content').text()).toBe('仅正文')
  })

  it('VtAlertTitle 可独立使用，支持 tag 与属性透传', () => {
    const wrapper = mount(VtAlertTitle, {
      attrs: { class: 'mb-0', 'data-testid': 't' },
      slots: { default: () => '独立标题' }
    })
    const el = wrapper.find('.vt-alert-title')
    expect(el.exists()).toBe(true)
    expect(el.element.tagName).toBe('DIV')
    expect(el.attributes('data-vt-part')).toBe('alert-title')
    expect(el.classes()).toContain('mb-0')
    expect(el.attributes('data-testid')).toBe('t')
    expect(el.text()).toBe('独立标题')

    const heading = mount(VtAlertTitle, {
      props: { tag: 'h3' },
      slots: { default: () => '标题' }
    })
    expect(heading.element.tagName).toBe('H3')
    expect(heading.find('h3.vt-alert-title').exists()).toBe(true)
  })

  it('在默认插槽里手动放 VtAlertTitle 也可用', () => {
    const wrapper = mount(VtAlert, {
      props: { type: 'info' },
      slots: { default: () => h(VtAlertTitle, null, () => '手动标题') }
    })
    expect(wrapper.find('.vt-alert__content .vt-alert-title').text()).toBe('手动标题')
  })
})

describe('VtAlert color', () => {
  it('语义色（含 danger / error 别名）写入 data-color，不写内联色', () => {
    for (const color of ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']) {
      const wrapper = mount(VtAlert, { props: { color } })
      const root = wrapper.find('.vt-alert')
      expect(root.attributes('data-color'), color).toBe(color)
      const el = root.element as HTMLElement
      expect(el.style.backgroundColor, color).toBe('')
      expect(el.style.color, color).toBe('')
    }
  })

  it('自定义 CSS 颜色：flat / elevated 作背景并按 getForeground 选前景；其他变体作文字色', () => {
    const flat = mount(VtAlert, { props: { color: '#3B5998' } })
    const flatRoot = flat.find('.vt-alert')
    const flatEl = flatRoot.element as HTMLElement
    expect(flatRoot.attributes('data-color')).toBeUndefined()
    expect(flatEl.style.backgroundColor).toBe('#3B5998')
    expect(flatEl.style.color).toBe('#ffffff')

    const elevatedLight = mount(VtAlert, { props: { variant: 'elevated', color: '#fafafa' } })
    const elevatedEl = elevatedLight.find('.vt-alert').element as HTMLElement
    expect(elevatedEl.style.backgroundColor).toBe('#fafafa')
    expect(elevatedEl.style.color).toBe('#000000')

    const translucent = mount(VtAlert, { props: { color: 'rgba(115, 103, 240, 0.08)' } })
    const translucentEl = translucent.find('.vt-alert').element as HTMLElement
    expect(translucentEl.style.backgroundColor).toBe('rgba(115, 103, 240, 0.08)')
    expect(translucentEl.style.color).toBe('')

    const tonal = mount(VtAlert, { props: { variant: 'tonal', color: 'var(--vt-color-info)' } })
    const tonalEl = tonal.find('.vt-alert').element as HTMLElement
    expect(tonalEl.style.color).toBe('var(--vt-color-info)')
    expect(tonalEl.style.backgroundColor).toBe('')

    const hsl = mount(VtAlert, { props: { variant: 'outlined', color: 'hsl(210, 90%, 50%)' } })
    const hslEl = hsl.find('.vt-alert').element as HTMLElement
    expect(hslEl.style.color).toBe('hsl(210, 90%, 50%)')
    expect(hslEl.style.backgroundColor).toBe('')
  })

  it('未知颜色名忽略；自定义颜色与 type 同时存在时仍渲染默认图标', () => {
    const unknown = mount(VtAlert, { props: { color: 'not-a-color' } })
    const root = unknown.find('.vt-alert')
    expect(root.attributes('data-color')).toBeUndefined()
    const el = root.element as HTMLElement
    expect(el.style.color).toBe('')
    expect(el.style.backgroundColor).toBe('')

    const typed = mount(VtAlert, { props: { type: 'warning', color: '#3B5998' } })
    expect(typed.find('.vt-alert').attributes('data-color')).toBeUndefined()
    expect(typed.find('.vt-alert').attributes('data-type')).toBe('warning')
    expect(typed.find('.vt-alert__prepend svg').html()).toBe(expectedIconHtml(defaultIcons.warning))
  })
})

describe('VtAlert 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('完整提示框（标题 / 正文 / 关闭按钮）通过 axe 检查', async () => {
    const wrapper = mount(VtAlert, {
      props: {
        type: 'warning',
        variant: 'tonal',
        title: '注意',
        text: '请确认邮箱可用',
        closable: true
      },
      attachTo: document.body
    })
    expect(await axe(wrapper.find('.vt-alert').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 渲染输出提示框结构，客户端 hydrate 无 mismatch 警告', async () => {
    const App = {
      render: () =>
        h(
          VtAlert,
          {
            type: 'success',
            variant: 'tonal',
            density: 'compact',
            title: 'SSR',
            text: 'body',
            closable: true,
            elevation: 3
          },
          { default: () => 'extra' }
        )
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-alert')
    expect(html).toContain('vt-alert-title')
    expect(html).toContain('vt-alert__close-btn')
    expect(html).toContain('data-variant="tonal"')
    expect(html).toContain('data-density="compact"')
    expect(html).toContain('data-color="success"')
    expect(html).toContain('<svg')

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

describe('alert.css 令牌规范', () => {
  const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
  const alertCss = readFileSync(resolve(stylesDir, 'alert.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  )
  const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
  const indexCss = readFileSync(resolve(stylesDir, 'index.css'), 'utf8')
  const indexTs = readFileSync(resolve(process.cwd(), 'packages/ui/src/index.ts'), 'utf8')

  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(alertCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(alertCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...alertCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-alert-')) continue // 组件局部变量
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('index.css 引入 alert.css；index.ts 导出 VtAlert 与 VtAlertTitle', () => {
    expect(indexCss).toContain("@import './alert.css';")
    expect(indexTs).toContain("default as VtAlert } from './components/VtAlert.vue'")
    expect(indexTs).toContain("default as VtAlertTitle } from './components/VtAlertTitle.vue'")
  })

  it('还原 Vuetify 网格结构、三档 density 与 默认主题覆盖', () => {
    expect(alertCss).toMatch(/\.vt-alert\s*\{[^}]*display:\s*grid/s)
    expect(alertCss).toMatch(
      /grid-template-areas:\s*'prepend content append close'\s+'\. content \. \.'/s
    )
    expect(alertCss).toMatch(/\.vt-alert\s*\{[^}]*padding:\s*16px/s)
    expect(alertCss).toMatch(/\.vt-alert\[data-density='default'\]\s*\{[^}]*padding-block:\s*16px/s)
    expect(alertCss).toMatch(
      /\.vt-alert\[data-density='comfortable'\]\s*\{[^}]*padding-block:\s*12px/s
    )
    expect(alertCss).toMatch(/\.vt-alert\[data-density='compact'\]\s*\{[^}]*padding-block:\s*8px/s)
    expect(alertCss).toMatch(
      /\.vt-alert\[data-density='default'\]\s*\{[^}]*border-radius:\s*var\(--vt-radius-lg\)/s
    )
    expect(alertCss).toMatch(
      /\.vt-alert\[data-variant='tonal'\]\s+\.vt-alert__underlay\s*\{[^}]*opacity:\s*0\.16/s
    )
    expect(alertCss).toMatch(/\.vt-alert\[data-variant='outlined'\]\s*\{[^}]*border-width:\s*thin/s)
    expect(alertCss).toMatch(/\.vt-alert\[data-variant='plain'\]\s*\{[^}]*opacity:\s*0\.62/s)
    expect(alertCss).toMatch(
      /\.vt-alert\[data-color='danger'\],\s*\.vt-alert\[data-color='error'\]\s*\{[^}]*--vt-alert-accent:\s*var\(--vt-color-danger\)/s
    )
    expect(alertCss).toMatch(/\.vt-alert__prepend\s*\{[^}]*grid-area:\s*prepend/s)
    expect(alertCss).toMatch(
      /\.vt-alert\[data-color\]\s+\.vt-alert__prepend\s*\{[^}]*width:\s*1\.875rem/s
    )
    expect(alertCss).toMatch(/\.vt-alert__prepend\s+\.vt-icon\s*\{[^}]*font-size:\s*1\.375rem/s)
    expect(alertCss).toMatch(
      /\.vt-alert-title\s*\{[^}]*font-size:\s*var\(--vt-typography-h5-size\)/s
    )
    expect(alertCss).toMatch(/\.vt-alert\s+\.vt-alert-title\s*\{[^}]*margin-block-end:\s*0\.25rem/s)
    expect(alertCss).toMatch(/\.vt-alert__close-btn\s+\.vt-icon\s*\{[^}]*font-size:\s*1\.25rem/s)
  })
})
