import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtCard, VtCardActions, VtCardItem, VtCardSubtitle, VtCardText, VtCardTitle } from '../src'

describe('VtCard 家族（默认皮肤）', () => {
  it('VtCard 根元素输出 vt-card 类名与 card 部件钩子，默认 variant 为 elevated', () => {
    const wrapper = mount(VtCard, { slots: { default: () => '内容' } })
    const root = wrapper.find('.vt-card')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('card')
    expect(root.attributes('data-variant')).toBe('elevated')
    expect(root.text()).toContain('内容')
  })

  it('六个子组件组合布局与 Vuetify 一致：item（prepend/content/append）→ text → actions', () => {
    const wrapper = mount(VtCard, {
      slots: {
        default: () => [
          h(
            VtCardItem,
            { title: '卡片标题', subtitle: '卡片副标题' },
            {
              prepend: () => h('span', { class: 'prepend-slot' }, '前'),
              append: () => h('span', { class: 'append-slot' }, '后')
            }
          ),
          h(VtCardText, null, () => '卡片正文'),
          h(VtCardActions, null, () => h('button', { class: 'action-btn' }, '操作'))
        ]
      }
    })

    const item = wrapper.find('.vt-card-item')
    expect(item.exists()).toBe(true)
    expect(item.attributes('data-vt-part')).toBe('card-item')
    expect(item.find('.vt-card-item__prepend .prepend-slot').text()).toBe('前')
    const content = item.find('.vt-card-item__content')
    expect(content.exists()).toBe(true)
    const title = content.find('.vt-card-title')
    expect(title.attributes('data-vt-part')).toBe('card-title')
    expect(title.text()).toBe('卡片标题')
    const subtitle = content.find('.vt-card-subtitle')
    expect(subtitle.attributes('data-vt-part')).toBe('card-subtitle')
    expect(subtitle.text()).toBe('卡片副标题')
    expect(item.find('.vt-card-item__append .append-slot').text()).toBe('后')

    const text = wrapper.find('.vt-card-text')
    expect(text.attributes('data-vt-part')).toBe('card-text')
    expect(text.text()).toBe('卡片正文')

    const actions = wrapper.find('.vt-card-actions')
    expect(actions.attributes('data-vt-part')).toBe('card-actions')
    expect(actions.find('.action-btn').text()).toBe('操作')

    // 顺序与 Vuetify 一致：item → text → actions
    const html = wrapper.find('.vt-card').html()
    expect(html.indexOf('vt-card-item')).toBeLessThan(html.indexOf('vt-card-text'))
    expect(html.indexOf('vt-card-text')).toBeLessThan(html.indexOf('vt-card-actions'))
  })

  it('VtCardTitle / VtCardSubtitle / VtCardText 支持独立使用与 tag 属性', () => {
    const wrapper = mount(VtCard, {
      slots: {
        default: () => [
          h(VtCardTitle, { tag: 'h3' }, () => '独立标题'),
          h(VtCardSubtitle, null, () => '独立副标题'),
          h(VtCardText, { tag: 'section' }, () => '独立正文')
        ]
      }
    })
    expect(wrapper.find('h3.vt-card-title').text()).toBe('独立标题')
    expect(wrapper.find('.vt-card-subtitle').text()).toBe('独立副标题')
    expect(wrapper.find('section.vt-card-text').text()).toBe('独立正文')
  })
})

describe('VtCard 变体与阴影', () => {
  it('variant 支持六种视觉变体，通过 data-variant 输出', () => {
    for (const variant of ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain'] as const) {
      const wrapper = mount(VtCard, { props: { variant } })
      expect(wrapper.find('.vt-card').attributes('data-variant')).toBe(variant)
    }
  })

  it('默认 elevated 阴影为 管理后台模板 elevation 6；elevation 可覆盖 0–24', () => {
    const defaultCard = mount(VtCard)
    const root = defaultCard.find('.vt-card')
    expect(root.attributes('data-elevation')).toBe('6')
    expect(root.element.style.getPropertyValue('--vt-card-elevation')).toBe('var(--vt-elevation-6)')

    const custom = mount(VtCard, { props: { elevation: 10 } })
    expect(custom.find('.vt-card').attributes('data-elevation')).toBe('10')
    expect(custom.find('.vt-card').element.style.getPropertyValue('--vt-card-elevation')).toBe(
      'var(--vt-elevation-10)'
    )

    const asString = mount(VtCard, { props: { elevation: '4' } })
    expect(asString.find('.vt-card').attributes('data-elevation')).toBe('4')
  })

  it('flat / border / 非 elevated 变体默认无阴影；显式 elevation 优先于 flat / border', () => {
    const flatVariant = mount(VtCard, { props: { variant: 'flat' } })
    expect(flatVariant.find('.vt-card').attributes('data-elevation')).toBe('0')
    expect(flatVariant.find('.vt-card').element.style.getPropertyValue('--vt-card-elevation')).toBe(
      'none'
    )

    const flatProp = mount(VtCard, { props: { flat: true } })
    expect(flatProp.find('.vt-card').attributes('data-flat')).toBeDefined()
    expect(flatProp.find('.vt-card').attributes('data-elevation')).toBe('0')

    const border = mount(VtCard, { props: { border: true } })
    expect(border.find('.vt-card').attributes('data-border')).toBeDefined()
    expect(border.find('.vt-card').attributes('data-elevation')).toBe('0')

    const outlined = mount(VtCard, { props: { variant: 'outlined' } })
    expect(outlined.find('.vt-card').attributes('data-elevation')).toBe('0')

    const explicit = mount(VtCard, { props: { flat: true, elevation: 8 } })
    expect(explicit.find('.vt-card').attributes('data-elevation')).toBe('8')

    const invalid = mount(VtCard, { props: { elevation: 25 } })
    expect(invalid.find('.vt-card').attributes('data-elevation')).toBe('6')

    const nullValue = mount(VtCard, { props: { elevation: null as unknown as undefined } })
    expect(nullValue.find('.vt-card').attributes('data-elevation')).toBe('6')
  })

  it('elevation 0 显式输出 none，嵌套卡片不会继承外层阴影', () => {
    const wrapper = mount(VtCard, {
      props: { elevation: 12 },
      slots: { default: () => h(VtCard, { variant: 'flat', elevation: 0 }) }
    })
    const cards = wrapper.findAll('.vt-card')
    expect(cards).toHaveLength(2)
    expect(cards[0].element.style.getPropertyValue('--vt-card-elevation')).toBe(
      'var(--vt-elevation-12)'
    )
    expect(cards[1].element.style.getPropertyValue('--vt-card-elevation')).toBe('none')
  })
})

describe('VtCard 颜色与圆角', () => {
  it('语义色写入 data-color，交由皮肤令牌着色，不在内联样式中写色值', () => {
    for (const color of ['primary', 'secondary', 'success', 'info', 'warning', 'danger']) {
      const wrapper = mount(VtCard, { props: { color } })
      const root = wrapper.find('.vt-card')
      expect(root.attributes('data-color')).toBe(color)
      const el = root.element as HTMLElement
      expect(el.style.backgroundColor).toBe('')
      expect(el.style.color).toBe('')
    }
  })

  it('自定义 CSS 颜色：elevated / flat 作为背景，其他变体作为文字色', () => {
    const elevated = mount(VtCard, { props: { color: 'rgba(47, 43, 61, 0.06)' } })
    const elevatedEl = elevated.find('.vt-card').element as HTMLElement
    expect(elevated.find('.vt-card').attributes('data-color')).toBeUndefined()
    expect(elevatedEl.style.backgroundColor).toBe('rgba(47, 43, 61, 0.06)')
    // 透明背景不计算前景色，沿用当前文字色
    expect(elevatedEl.style.color).toBe('')

    const flat = mount(VtCard, { props: { variant: 'flat', color: 'rgba(115, 103, 240, 0.08)' } })
    expect((flat.find('.vt-card').element as HTMLElement).style.backgroundColor).toBe(
      'rgba(115, 103, 240, 0.08)'
    )

    const outlined = mount(VtCard, {
      props: { variant: 'outlined', color: 'var(--vt-color-info)' }
    })
    const outlinedEl = outlined.find('.vt-card').element as HTMLElement
    expect(outlined.find('.vt-card').attributes('data-color')).toBeUndefined()
    expect(outlinedEl.style.color).toBe('var(--vt-color-info)')
    expect(outlinedEl.style.backgroundColor).toBe('')
  })

  it('自定义不透明背景按 Vuetify getForeground 选择黑 / 白前景', () => {
    const dark = mount(VtCard, { props: { color: '#3B5998' } })
    const darkEl = dark.find('.vt-card').element as HTMLElement
    expect(darkEl.style.backgroundColor).toBe('#3B5998')
    expect(darkEl.style.color).toBe('#ffffff')

    const light = mount(VtCard, { props: { color: '#fafafa' } })
    const lightEl = light.find('.vt-card').element as HTMLElement
    expect(lightEl.style.color).toBe('#000000')

    // hsl 同样按 APCA 计算前景色
    const hsl = mount(VtCard, { props: { color: 'hsl(210, 90%, 30%)' } })
    const hslEl = hsl.find('.vt-card').element as HTMLElement
    expect(hslEl.style.backgroundColor).toBe('hsl(210, 90%, 30%)')
    expect(hslEl.style.color).toBe('#ffffff')
  })

  it('未知 color 名称忽略（不输出 data-color 或内联色）', () => {
    const wrapper = mount(VtCard, { props: { color: 'not-a-color' } })
    const el = wrapper.find('.vt-card').element as HTMLElement
    expect(wrapper.find('.vt-card').attributes('data-color')).toBeUndefined()
    expect(el.style.backgroundColor).toBe('')
    expect(el.style.color).toBe('')
  })

  it('rounded 支持默认 6px、true / false / 0 / sm / lg / xl / pill / circle / shaped', () => {
    expect(mount(VtCard).find('.vt-card').attributes('data-rounded')).toBeUndefined()
    expect(
      mount(VtCard, { props: { rounded: true } })
        .find('.vt-card')
        .attributes('data-rounded')
    ).toBeUndefined()
    expect(
      mount(VtCard, { props: { rounded: false } })
        .find('.vt-card')
        .attributes('data-rounded')
    ).toBe('0')
    expect(
      mount(VtCard, { props: { rounded: 0 } })
        .find('.vt-card')
        .attributes('data-rounded')
    ).toBe('0')
    for (const rounded of ['sm', 'lg', 'xl', 'pill', 'circle', 'shaped']) {
      expect(
        mount(VtCard, { props: { rounded } }).find('.vt-card').attributes('data-rounded'),
        rounded
      ).toBe(rounded)
    }
  })

  it('width / height / min-* / max-* 按 Vuetify convertToUnit 输出', () => {
    const wrapper = mount(VtCard, {
      props: {
        width: 300,
        height: '100%',
        minWidth: '120',
        minHeight: 0,
        maxWidth: '1000',
        maxHeight: 'auto'
      }
    })
    const el = wrapper.find('.vt-card').element as HTMLElement
    expect(el.style.width).toBe('300px')
    expect(el.style.height).toBe('100%')
    expect(el.style.minWidth).toBe('120px')
    expect(el.style.minHeight).toBe('0px')
    expect(el.style.maxWidth).toBe('1000px')
    expect(el.style.maxHeight).toBe('auto')

    const none = mount(VtCard)
    const noneEl = none.find('.vt-card').element as HTMLElement
    expect(noneEl.style.width).toBe('')
    expect(noneEl.style.maxWidth).toBe('')
  })

  it('外部 class / style / 其他 attrs 与内部 elevation 样式合并透传', () => {
    const wrapper = mount(VtCard, {
      props: { elevation: 4 },
      attrs: { class: 'mb-4', style: 'max-width: 320px', 'data-testid': 'card' }
    })
    const root = wrapper.find('.vt-card')
    expect(root.classes()).toContain('mb-4')
    expect(root.attributes('data-testid')).toBe('card')
    const el = root.element as HTMLElement
    expect(el.style.maxWidth).toBe('320px')
    expect(el.style.getPropertyValue('--vt-card-elevation')).toBe('var(--vt-elevation-4)')
  })
})

describe('VtCard 状态与便捷插槽', () => {
  it('loading：输出 data-loading、aria-busy 与顶部加载条，loader 插槽可替换', () => {
    const wrapper = mount(VtCard, { props: { loading: true }, slots: { default: () => '内容' } })
    const root = wrapper.find('.vt-card')
    expect(root.attributes('data-loading')).toBeDefined()
    expect(root.attributes('aria-busy')).toBe('true')
    expect(root.find('.vt-card__loader').exists()).toBe(true)
    expect(root.find('.vt-card__loader .vt-card__loader-bar').exists()).toBe(true)

    const custom = mount(VtCard, {
      props: { loading: true },
      slots: { loader: () => h('span', { class: 'my-loader' }, '加载中') }
    })
    expect(custom.find('.vt-card__loader .my-loader').text()).toBe('加载中')
    expect(custom.find('.vt-card__loader-bar').exists()).toBe(false)
  })

  it('disabled：输出 data-disabled / aria-disabled / tabindex=-1；未传时不输出对应属性', () => {
    const wrapper = mount(VtCard, { props: { disabled: true } })
    const root = wrapper.find('.vt-card')
    expect(root.attributes('data-disabled')).toBeDefined()
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.attributes('tabindex')).toBe('-1')

    const normal = mount(VtCard)
    const normalRoot = normal.find('.vt-card')
    expect(normalRoot.attributes('data-disabled')).toBeUndefined()
    expect(normalRoot.attributes('aria-disabled')).toBeUndefined()
    expect(normalRoot.attributes('tabindex')).toBeUndefined()
    expect(normalRoot.attributes('data-loading')).toBeUndefined()
    expect(normalRoot.attributes('aria-busy')).toBeUndefined()
  })

  it('title / subtitle / text props 与对应插槽自动生成 VtCardItem / VtCardText', () => {
    const wrapper = mount(VtCard, {
      props: { title: '快捷标题', subtitle: '快捷副标题', text: '快捷正文' }
    })
    expect(wrapper.find('.vt-card-title').text()).toBe('快捷标题')
    expect(wrapper.find('.vt-card-subtitle').text()).toBe('快捷副标题')
    expect(wrapper.find('.vt-card-text').text()).toBe('快捷正文')

    const slots = mount(VtCard, {
      slots: {
        prepend: () => h('span', { class: 'pre' }, 'pre'),
        title: () => '插槽标题',
        subtitle: () => '插槽副标题',
        append: () => h('span', { class: 'app' }, 'app'),
        text: () => '插槽正文',
        default: () => '默认内容',
        actions: () => h('button', { class: 'act' }, '确定')
      }
    })
    expect(slots.find('.vt-card-item__prepend .pre').text()).toBe('pre')
    expect(slots.find('.vt-card-title').text()).toBe('插槽标题')
    expect(slots.find('.vt-card-subtitle').text()).toBe('插槽副标题')
    expect(slots.find('.vt-card-item__append .app').text()).toBe('app')
    expect(slots.find('.vt-card-text').text()).toBe('插槽正文')
    expect(slots.find('.vt-card-actions .act').text()).toBe('确定')
    const html = slots.find('.vt-card').html()
    expect(html.indexOf('插槽正文')).toBeLessThan(html.indexOf('默认内容'))
    expect(html.indexOf('默认内容')).toBeLessThan(html.indexOf('vt-card-actions'))
  })

  it('只有 prepend 插槽时仍渲染 VtCardItem，但不渲染空标题 / 副标题', () => {
    const wrapper = mount(VtCard, {
      slots: { prepend: () => h('span', '图标'), default: () => '正文' }
    })
    expect(wrapper.find('.vt-card-item').exists()).toBe(true)
    expect(wrapper.find('.vt-card-title').exists()).toBe(false)
    expect(wrapper.find('.vt-card-subtitle').exists()).toBe(false)
  })

  it('VtCardItem 支持 title / subtitle 插槽覆盖与默认插槽追加在 content 区', () => {
    const wrapper = mount(VtCard, {
      slots: {
        default: () =>
          h(
            VtCardItem,
            { title: 'prop 标题' },
            {
              title: () => 'slot 标题',
              default: () => h('span', { class: 'extra' }, '附加')
            }
          )
      }
    })
    const content = wrapper.find('.vt-card-item__content')
    expect(content.find('.vt-card-title').text()).toBe('slot 标题')
    expect(content.find('.extra').text()).toBe('附加')
  })

  it('tag 可更换根标签；VtCardItem / VtCardActions 同样支持 tag', () => {
    const card = mount(VtCard, { props: { tag: 'section' } })
    expect(card.element.tagName).toBe('SECTION')
    const item = mount(VtCardItem, { props: { tag: 'header', title: 'x' } })
    expect(item.element.tagName).toBe('HEADER')
    const actions = mount(VtCardActions, { props: { tag: 'footer' } })
    expect(actions.element.tagName).toBe('FOOTER')
  })

  it('VtCardText / VtCardSubtitle 的 opacity 写入对应 CSS 变量', () => {
    const text = mount(VtCardText, { props: { opacity: 0.6 } })
    expect((text.element as HTMLElement).style.getPropertyValue('--vt-card-text-opacity')).toBe(
      '0.6'
    )
    const subtitle = mount(VtCardSubtitle, { props: { opacity: 0.5 } })
    expect(
      (subtitle.element as HTMLElement).style.getPropertyValue('--vt-card-subtitle-opacity')
    ).toBe('0.5')
  })
})

describe('VtCard 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('完整卡片组合通过 axe 无障碍检查', async () => {
    const wrapper = mount(VtCard, {
      props: { title: '标题', subtitle: '副标题', text: '正文' },
      slots: { actions: () => h('button', { type: 'button' }, '确定') },
      attachTo: document.body
    })
    expect(await axe(wrapper.find('.vt-card').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 渲染输出含卡片结构，客户端 hydrate 无 mismatch 警告', async () => {
    const App = {
      render: () =>
        h(
          VtCard,
          { title: 'SSR', subtitle: 'sub', text: 'body', loading: true },
          { actions: () => h('button', 'ok') }
        )
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-card')
    expect(html).toContain('vt-card-item')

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

describe('card.css 令牌规范', () => {
  const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
  const cardCss = readFileSync(resolve(stylesDir, 'card.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  )
  const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')

  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(cardCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(cardCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...cardCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-card-')) continue // 组件局部变量（内联或本文件定义）
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('还原 默认主题卡片容器、标题区与内边距', () => {
    expect(cardCss).toMatch(/\.vt-card\s*\{[^}]*border-radius:\s*var\(--vt-radius-md\)/s)
    expect(cardCss).toMatch(/\.vt-card-item\s*\{[^}]*padding:\s*24px/s)
    expect(cardCss).toMatch(/\.vt-card-item\s*\{[^}]*display:\s*grid/s)
    expect(cardCss).toMatch(
      /\.vt-card-item\s*\{[^}]*grid-template-areas:\s*'prepend content append'/s
    )
    expect(cardCss).toMatch(/\.vt-card-item\s+\.vt-card-title\s*\{[^}]*padding:\s*0\b/s)
    expect(cardCss).toMatch(/\.vt-card-item\s+\.vt-card-subtitle\s*\{[^}]*padding:\s*0\b/s)
    expect(cardCss).toMatch(/\.vt-card-text\s*\{[^}]*padding:\s*24px/s)
    expect(cardCss).toMatch(
      /\.vt-card-text\s*\{[^}]*font-size:\s*var\(--vt-typography-body-1-size\)/s
    )
    expect(cardCss).toMatch(/\.vt-card-title\s*\{[^}]*font-size:\s*var\(--vt-typography-h5-size\)/s)
    expect(cardCss).toMatch(/\.vt-card-actions\s*\{[^}]*padding:\s*0 12px 12px/s)
    expect(cardCss).toMatch(/\.vt-card\[data-variant='outlined'\][^{]*\{[^}]*border-width:\s*thin/s)
    expect(cardCss).toMatch(
      /\.vt-card\[data-variant='tonal'\]\s+\.vt-card__underlay\s*\{[^}]*opacity:\s*0\.16/s
    )
    expect(cardCss).toMatch(
      /\.vt-card\[data-disabled\]\s*>\s*:not\(\.vt-card__loader\)\s*\{[^}]*opacity:\s*0\.6/s
    )
    expect(cardCss).toMatch(/\.vt-card__loader\s*\{[^}]*height:\s*2px/s)
  })
})
