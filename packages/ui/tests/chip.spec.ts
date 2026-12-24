import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick, type VNodeChild } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtChip } from '../src'

const VARIANTS = ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain'] as const
const COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error'] as const
const SIZES = ['x-small', 'small', 'default', 'large', 'x-large'] as const

describe('VtChip（默认皮肤）', () => {
  it('默认对齐 默认主题默认值：label、tonal、default 尺寸，无颜色与交互钩子', () => {
    const wrapper = mount(VtChip, { slots: { default: () => '标签' } })
    const root = wrapper.find('.vt-chip')
    expect(root.element.tagName).toBe('SPAN')
    expect(root.attributes('data-vt-part')).toBe('chip')
    expect(root.attributes('data-variant')).toBe('tonal')
    expect(root.attributes('data-size')).toBe('default')
    expect(root.attributes('data-label')).toBe('')
    expect(root.attributes('data-color')).toBeUndefined()
    expect(root.attributes('data-clickable')).toBeUndefined()
    expect(root.attributes('data-disabled')).toBeUndefined()
    expect(root.attributes('role')).toBeUndefined()
    expect(root.attributes('tabindex')).toBeUndefined()
    expect(root.find('.vt-chip__content').text()).toBe('标签')
    expect(root.find('.vt-chip__underlay').exists()).toBe(true)
    expect(root.find('.vt-chip__overlay').exists()).toBe(false)
    expect(root.find('.vt-chip__prepend').exists()).toBe(false)
    expect(root.find('.vt-chip__append').exists()).toBe(false)
    expect(root.find('.vt-chip__close').exists()).toBe(false)
  })

  it('label 默认 true（默认主题默认值），:label="false" 时移除 data-label', () => {
    expect(mount(VtChip).find('.vt-chip').attributes('data-label')).toBe('')
    expect(
      mount(VtChip, { props: { label: false } })
        .find('.vt-chip')
        .attributes('data-label')
    ).toBeUndefined()
  })

  it('variant 透出 6 种 Vuetify 变体钩子，默认 tonal', () => {
    expect(mount(VtChip).find('.vt-chip').attributes('data-variant')).toBe('tonal')
    for (const variant of VARIANTS) {
      const wrapper = mount(VtChip, { props: { variant } })
      expect(wrapper.find('.vt-chip').attributes('data-variant')).toBe(variant)
    }
  })

  it('color 支持语义色（error 与 danger 都可用），空字符串视为未传', () => {
    for (const color of COLORS) {
      const wrapper = mount(VtChip, { props: { color } })
      const root = wrapper.find('.vt-chip')
      expect(root.attributes('data-color')).toBe(color)
      expect(root.attributes('style') ?? '').not.toContain('--vt-chip-accent')
    }
    const empty = mount(VtChip, { props: { color: '' } })
    expect(empty.find('.vt-chip').attributes('data-color')).toBeUndefined()
    expect(empty.find('.vt-chip').attributes('style') ?? '').not.toContain('--vt-chip-accent')
  })

  it('自定义 CSS 颜色通过内联局部变量传入，样式文件里不写死色值', () => {
    const tonal = mount(VtChip, { props: { color: '#3B5998' } })
    const tonalRoot = tonal.find('.vt-chip')
    expect(tonalRoot.attributes('data-color')).toBeUndefined()
    const tonalStyle = tonalRoot.attributes('style') ?? ''
    expect(tonalStyle).toContain('--vt-chip-accent: #3B5998')
    expect(tonalStyle).toContain('--vt-chip-activated-opacity: 0.16')
    expect(tonalStyle).toContain('--vt-chip-border: currentColor')
    expect(tonalStyle).not.toContain('--vt-chip-on-accent')

    const elevated = mount(VtChip, { props: { color: '#3B5998', variant: 'elevated' } })
    const elevatedStyle = elevated.find('.vt-chip').attributes('style') ?? ''
    expect(elevatedStyle).toContain('--vt-chip-accent: #3B5998')
    expect(elevatedStyle).toContain('--vt-chip-bg: #3B5998')
    expect(elevatedStyle).toContain('--vt-chip-on-accent: #ffffff')

    const light = mount(VtChip, { props: { color: '#fafafa', variant: 'flat' } })
    expect(light.find('.vt-chip').attributes('style') ?? '').toContain(
      '--vt-chip-on-accent: #000000'
    )

    // 透明背景不计算前景色，沿用默认文字色
    const transparent = mount(VtChip, {
      props: { color: 'rgba(47, 43, 61, 0.06)', variant: 'elevated' }
    })
    const transparentStyle = transparent.find('.vt-chip').attributes('style') ?? ''
    expect(transparentStyle).toContain('--vt-chip-bg: rgba(47, 43, 61, 0.06)')
    expect(transparentStyle).not.toContain('--vt-chip-on-accent')

    // hsl 由共享 getForeground 解析出前景色；var(--*) 无法解析，只应用颜色
    const hsl = mount(VtChip, {
      props: { color: 'hsl(210, 90%, 50%)', variant: 'elevated' }
    })
    const hslStyle = hsl.find('.vt-chip').attributes('style') ?? ''
    expect(hslStyle).toContain('--vt-chip-bg: hsl(210, 90%, 50%)')
    expect(hslStyle).toContain('--vt-chip-on-accent: #ffffff')

    const cssVar = mount(VtChip, { props: { color: 'var(--vt-color-info)', variant: 'outlined' } })
    expect(cssVar.find('.vt-chip').attributes('style') ?? '').toContain(
      '--vt-chip-accent: var(--vt-color-info)'
    )
  })

  it('未知 color 名称忽略（不输出 data-color 或内联色）', () => {
    const wrapper = mount(VtChip, { props: { color: 'not-a-color' } })
    const root = wrapper.find('.vt-chip')
    expect(root.attributes('data-color')).toBeUndefined()
    expect(root.attributes('style') ?? '').not.toContain('--vt-chip-accent')
  })

  it('size 支持五档与自定义尺寸（数字 / CSS 长度输出宽高）', () => {
    for (const size of SIZES) {
      const wrapper = mount(VtChip, { props: { size } })
      expect(wrapper.find('.vt-chip').attributes('data-size')).toBe(size)
    }
    const numeric = mount(VtChip, { props: { size: 30 } })
    const numericStyle = numeric.find('.vt-chip').attributes('style') ?? ''
    expect(numericStyle).toContain('width: 30px')
    expect(numericStyle).toContain('height: 30px')

    const custom = mount(VtChip, { props: { size: '2rem' } })
    const customStyle = custom.find('.vt-chip').attributes('style') ?? ''
    expect(customStyle).toContain('width: 2rem')
    expect(customStyle).toContain('height: 2rem')
  })

  it('prepend-icon / append-icon 用 VtIcon 渲染离线 SVG，插槽优先', () => {
    const wrapper = mount(VtChip, {
      props: { prependIcon: 'tabler-user', appendIcon: 'tabler-star' },
      slots: { default: () => '标签' }
    })
    const prepend = wrapper.find('.vt-chip__prepend')
    const append = wrapper.find('.vt-chip__append')
    expect(prepend.find('.vt-icon.vt-chip__icon').exists()).toBe(true)
    expect(append.find('.vt-icon.vt-chip__icon').exists()).toBe(true)
    expect(prepend.find('svg').exists()).toBe(true)
    expect(append.find('svg').exists()).toBe(true)
    expect(prepend.find('svg').attributes('aria-hidden')).toBe('true')

    const slotted = mount(VtChip, {
      props: { prependIcon: 'tabler-user', appendIcon: 'tabler-star' },
      slots: {
        prepend: () => h('span', { class: 'custom-prepend' }, '前'),
        append: () => h('span', { class: 'custom-append' }, '后')
      }
    })
    expect(slotted.find('.vt-chip__prepend .custom-prepend').exists()).toBe(true)
    expect(slotted.find('.vt-chip__append .custom-append').exists()).toBe(true)
    expect(slotted.find('.vt-chip__prepend svg').exists()).toBe(false)
    expect(slotted.find('.vt-chip__append svg').exists()).toBe(false)
  })
})

describe('VtChip 可关闭', () => {
  it('closable 渲染关闭按钮：type=button、aria-label、VtIcon 图标', () => {
    const wrapper = mount(VtChip, { props: { closable: true }, slots: { default: () => '标签' } })
    const close = wrapper.find('.vt-chip__close')
    expect(close.exists()).toBe(true)
    expect(close.element.tagName).toBe('BUTTON')
    expect(close.attributes('type')).toBe('button')
    expect(close.attributes('aria-label')).toBe('关闭')
    expect(close.attributes('data-vt-part')).toBe('chip-close')
    expect(close.find('.vt-icon.vt-chip__close-icon').exists()).toBe(true)
    expect(close.find('svg').exists()).toBe(true)
    expect(close.find('svg').attributes('aria-hidden')).toBe('true')
  })

  it('点击关闭按钮：emit click:close 与 update:modelValue(false)，chip 隐藏且不触发根 click', async () => {
    const onRootClick = vi.fn()
    const onClose = vi.fn()
    const wrapper = mount(VtChip, {
      props: { closable: true },
      attrs: { onClick: onRootClick, 'onClick:close': onClose },
      slots: { default: () => '标签' }
    })
    await wrapper.find('.vt-chip__close').trigger('click')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose.mock.calls[0][0]).toBeInstanceOf(Event)
    expect(wrapper.emitted('click:close')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    expect(wrapper.find('.vt-chip').exists()).toBe(false)
    expect(onRootClick).not.toHaveBeenCalled()
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('modelValue=false 时不渲染；受控更新可切换显示', async () => {
    const wrapper = mount(VtChip, {
      props: { closable: true, modelValue: false },
      slots: { default: () => '标签' }
    })
    expect(wrapper.find('.vt-chip').exists()).toBe(false)
    await wrapper.setProps({ modelValue: true })
    expect(wrapper.find('.vt-chip').exists()).toBe(true)
    await wrapper.setProps({ modelValue: false })
    expect(wrapper.find('.vt-chip').exists()).toBe(false)
  })

  it('disabled 时关闭按钮原生禁用，点击不触发 click:close', async () => {
    const onClose = vi.fn()
    const wrapper = mount(VtChip, {
      props: { closable: true, disabled: true },
      attrs: { 'onClick:close': onClose },
      slots: { default: () => '标签' }
    })
    const close = wrapper.find('.vt-chip__close')
    expect(close.attributes('disabled')).toBeDefined()
    await close.trigger('click')
    expect(onClose).not.toHaveBeenCalled()
    expect(wrapper.emitted('click:close')).toBeUndefined()
    expect(wrapper.find('.vt-chip').exists()).toBe(true)
  })
})

describe('VtChip 可点击与禁用', () => {
  it('绑定 @click 后成为可点击元素：tabindex=0、overlay 与点击事件', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VtChip, {
      attrs: { onClick },
      slots: { default: () => '标签' }
    })
    const root = wrapper.find('.vt-chip')
    expect(root.attributes('data-clickable')).toBe('')
    expect(root.attributes('tabindex')).toBe('0')
    expect(root.attributes('role')).toBeUndefined()
    expect(root.find('.vt-chip__overlay').exists()).toBe(true)

    await root.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('可点击时 Enter / Space 触发 click 并阻止默认滚动，其他键不触发', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VtChip, { attrs: { onClick }, slots: { default: () => '标签' } })
    const root = wrapper.find('.vt-chip')

    for (const key of ['Enter', ' ']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      root.element.dispatchEvent(event)
      expect(event.defaultPrevented, key).toBe(true)
    }
    expect(onClick).toHaveBeenCalledTimes(2)

    await root.trigger('keydown', { key: 'a' })
    await root.trigger('keydown', { key: 'Tab' })
    expect(onClick).toHaveBeenCalledTimes(2)

    const passive = mount(VtChip, { slots: { default: () => '标签' } })
    await passive.find('.vt-chip').trigger('keydown', { key: 'Enter' })
    expect(passive.emitted('click')).toBeUndefined()
  })

  it('关闭按钮上的键盘事件不触发根元素 click', async () => {
    const onRootClick = vi.fn()
    const onClose = vi.fn()
    const wrapper = mount(VtChip, {
      props: { closable: true },
      attrs: { onClick: onRootClick, 'onClick:close': onClose },
      slots: { default: () => '标签' }
    })
    const close = wrapper.find('.vt-chip__close')
    await close.trigger('keydown', { key: 'Enter' })
    expect(onRootClick).not.toHaveBeenCalled()
    await close.trigger('click')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onRootClick).not.toHaveBeenCalled()
  })

  it('disabled：不进入 tab 顺序、不响应点击与键盘，并标记 aria-disabled', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VtChip, {
      props: { disabled: true },
      attrs: { onClick },
      slots: { default: () => '禁用' }
    })
    const root = wrapper.find('.vt-chip')
    expect(root.attributes('data-disabled')).toBe('')
    expect(root.attributes('data-clickable')).toBeUndefined()
    expect(root.attributes('tabindex')).toBeUndefined()
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.find('.vt-chip__overlay').exists()).toBe(false)

    await root.trigger('click')
    await root.trigger('keydown', { key: 'Enter' })
    await root.trigger('keydown', { key: ' ' })
    expect(onClick).not.toHaveBeenCalled()
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('disabled 且未绑定点击时只是静态禁用标签，不输出 aria-disabled', () => {
    const wrapper = mount(VtChip, { props: { disabled: true }, slots: { default: () => '禁用' } })
    const root = wrapper.find('.vt-chip')
    expect(root.attributes('data-disabled')).toBe('')
    expect(root.attributes('aria-disabled')).toBeUndefined()
    expect(root.attributes('tabindex')).toBeUndefined()
  })
})

describe('VtChip 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('可点击 + 可关闭 + 前置图标通过 axe 无障碍检查', async () => {
    const wrapper = mount(VtChip, {
      props: { closable: true, prependIcon: 'tabler-user', color: 'primary' },
      attrs: { onClick: () => {} },
      slots: { default: () => '标签' },
      attachTo: document.body
    })
    expect(await axe(wrapper.find('.vt-chip').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('disabled 的标签与关闭按钮通过 axe 无障碍检查', async () => {
    const clickable = mount(VtChip, {
      props: { closable: true, disabled: true },
      attrs: { onClick: () => {} },
      slots: { default: () => '禁用标签' },
      attachTo: document.body
    })
    expect(await axe(clickable.find('.vt-chip').element, axeRules)).toHaveNoViolations()
    clickable.unmount()

    const plain = mount(VtChip, {
      props: { closable: true, disabled: true },
      slots: { default: () => '禁用标签' },
      attachTo: document.body
    })
    expect(await axe(plain.find('.vt-chip').element, axeRules)).toHaveNoViolations()
    plain.unmount()
  })

  async function hydrateCleanly(render: () => VNodeChild): Promise<string[]> {
    const App = { render }
    const html = await renderToString(createSSRApp(App))
    const container = document.createElement('div')
    container.id = 'app'
    container.innerHTML = html
    document.body.appendChild(container)

    const warns: string[] = []
    const app = createSSRApp(App)
    app.config.warnHandler = (msg) => {
      warns.push(msg)
    }
    app.mount(container)
    await nextTick()
    app.unmount()
    container.remove()
    return warns
  }

  it('SSR 输出完整结构，客户端 hydrate 无 mismatch 警告', async () => {
    const render = () =>
      h(
        VtChip,
        {
          closable: true,
          prependIcon: 'tabler-user',
          appendIcon: 'tabler-star',
          color: 'primary',
          variant: 'outlined',
          size: 'large',
          label: false,
          onClick: () => {}
        },
        () => 'SSR 标签'
      )
    const App = { render }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-chip')
    expect(html).toContain('vt-chip__close')
    expect(html).toContain('vt-chip__prepend')
    expect(html).toContain('vt-chip__append')
    expect(html).toContain('<svg')
    expect(html).toContain('data-clickable')
    expect(html).toContain('tabindex="0"')

    expect(await hydrateCleanly(render)).toEqual([])
  })

  it('modelValue=false 的 SSR 不输出根元素，hydrate 无 mismatch 警告', async () => {
    const render = () => h(VtChip, { closable: true, modelValue: false }, () => '隐藏')
    const html = await renderToString(createSSRApp({ render }))
    expect(html).not.toContain('vt-chip')
    expect(await hydrateCleanly(render)).toEqual([])
  })
})

describe('chip.css 令牌规范与样式钩子', () => {
  const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
  const chipCss = readFileSync(resolve(stylesDir, 'chip.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  )
  const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
  const indexCss = readFileSync(resolve(stylesDir, 'index.css'), 'utf8')

  it('index.css 引入 chip.css', () => {
    expect(indexCss).toContain("@import './chip.css';")
  })

  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(chipCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(chipCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...chipCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-chip-')) continue
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('6 种变体、7 个语义色名、5 档尺寸与状态钩子都有样式', () => {
    for (const variant of VARIANTS) {
      expect(chipCss, variant).toContain(`.vt-chip[data-variant='${variant}']`)
    }
    for (const color of COLORS) {
      expect(chipCss, color).toContain(`.vt-chip[data-color='${color}']`)
    }
    for (const size of SIZES) {
      expect(chipCss, size).toContain(`.vt-chip[data-size='${size}']`)
    }
    for (const hook of ['data-label', 'data-clickable', 'data-disabled']) {
      expect(chipCss, hook).toContain(`[${hook}]`)
    }
    for (const part of [
      'vt-chip__prepend',
      'vt-chip__append',
      'vt-chip__content',
      'vt-chip__close',
      'vt-chip__overlay',
      'vt-chip__underlay'
    ]) {
      expect(chipCss, part).toContain(part)
    }
  })

  it('还原 Vuetique 默认主题 对 VChip 的覆盖：尺寸、字重、圆角、关闭按钮与禁用态', () => {
    expect(chipCss).toMatch(/\.vt-chip\s*\{[^}]*font-weight:\s*var\(--vt-font-weight-medium\)/s)
    expect(chipCss).toMatch(/\.vt-chip\s*\{[^}]*line-height:\s*1\.25rem/s)
    expect(chipCss).toMatch(/\.vt-chip\s*\{[^}]*border-radius:\s*var\(--vt-radius-full\)/s)
    expect(chipCss).toMatch(
      /\.vt-chip\[data-label\]\s*\{[^}]*border-radius:\s*var\(--vt-radius-md\)/s
    )
    expect(chipCss).toMatch(/\.vt-chip\[data-size='default'\]\s*\{[^}]*--vt-chip-height:\s*32px/s)
    expect(chipCss).toMatch(/\.vt-chip\[data-size='small'\]\s*\{[^}]*--vt-chip-height:\s*24px/s)
    expect(chipCss).toMatch(/\.vt-chip\[data-size='x-small'\]\s*\{[^}]*--vt-chip-height:\s*20px/s)
    expect(chipCss).toMatch(
      /\.vt-chip\[data-variant='elevated'\],\s*\.vt-chip\[data-variant='flat'\]\s*\{[^}]*background-color:\s*var\(--vt-chip-bg\)/s
    )
    expect(chipCss).toMatch(/\.vt-chip\[data-variant='outlined'\]\s*\{[^}]*border-width:\s*1px/s)
    expect(chipCss).toMatch(
      /\.vt-chip\[data-variant='tonal'\]\s+\.vt-chip__underlay\s*\{[^}]*opacity:\s*var\(--vt-chip-activated-opacity\)/s
    )
    expect(chipCss).toMatch(/\.vt-chip\[data-variant='plain'\]\s*\{[^}]*opacity:\s*0\.26/s)
    expect(chipCss).toMatch(/\.vt-chip__close\s*\{[^}]*margin-inline:\s*4px -6px/s)
    expect(chipCss).toMatch(/\.vt-chip\[data-disabled\]\s*\{[^}]*opacity:\s*0\.3/s)
    expect(chipCss).toMatch(/\.vt-chip\[data-clickable\]\s*\{[^}]*cursor:\s*pointer/s)
  })
})
