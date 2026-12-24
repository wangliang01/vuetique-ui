import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createSSRApp, defineComponent, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtTimeline, VtTimelineItem } from '../src'

interface ItemSpec {
  props?: Record<string, unknown>
  body?: string
  opposite?: string
  iconSlot?: boolean
}

function timeline(
  props: Record<string, unknown> = {},
  items: ItemSpec[] = [{ body: 'A' }, { body: 'B' }]
) {
  return h(VtTimeline, props, {
    default: () =>
      items.map((item, index) =>
        h(
          VtTimelineItem,
          { key: index, ...(item.props ?? {}) },
          {
            default: () => h('p', { class: 'item-body' }, item.body ?? `Item ${index + 1}`),
            ...(item.opposite !== undefined
              ? { opposite: () => h('p', { class: 'item-opposite' }, item.opposite) }
              : {}),
            ...(item.iconSlot ? { icon: () => h('span', { class: 'custom-icon' }, '★') } : {})
          }
        )
      )
  })
}

function cssVar(el: Element, name: string): string {
  return (el as HTMLElement).style.getPropertyValue(name)
}

describe('VtTimeline（默认皮肤）', () => {
  it('默认渲染网格容器与条目结构：data-vt-part 钩子、默认对齐与连线三段', () => {
    const wrapper = mount(timeline())
    const root = wrapper.find('[data-vt-part="timeline"]')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('vt-timeline')
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('data-direction')).toBe('vertical')
    expect(root.attributes('data-align')).toBe('center')
    expect(root.attributes('data-justify')).toBe('auto')
    expect(root.attributes('data-density')).toBe('default')
    expect(root.attributes('data-side')).toBeUndefined()
    expect(root.attributes('data-truncate-line')).toBeUndefined()
    expect(root.attributes('data-line-color')).toBeUndefined()
    expect(root.attributes('data-reverse')).toBeUndefined()
    expect(cssVar(root.element, '--vt-timeline-line-thickness')).toBe('1.5px')

    const items = wrapper.findAll('[data-vt-part="timeline-item"]')
    expect(items).toHaveLength(2)
    expect(items[0].classes()).toContain('vt-timeline-item')
    expect(items[0].find('[data-vt-part="timeline-item-body"]').text()).toBe('A')
    expect(items[0].find('[data-vt-part="timeline-item-opposite"]').exists()).toBe(true)

    const divider = items[0].find('[data-vt-part="timeline-divider"]')
    expect(divider.classes()).toContain('vt-timeline-divider')
    expect(divider.find('[data-vt-part="timeline-divider-before"]').exists()).toBe(true)
    expect(divider.find('[data-vt-part="timeline-divider-after"]').exists()).toBe(true)
    expect(divider.attributes('data-fill-dot')).toBeUndefined()

    const dot = divider.find('[data-vt-part="timeline-divider-dot"]')
    expect(dot.classes()).toContain('vt-timeline-divider__dot')
    expect(dot.attributes('data-size')).toBe('default')
    expect(dot.attributes('data-elevation')).toBeUndefined()
    const inner = dot.find('[data-vt-part="timeline-divider-inner-dot"]')
    expect(inner.exists()).toBe(true)
    expect(inner.attributes('data-color')).toBeUndefined()
  })

  it('side / density 钩子：density 非 default 且未传 side 时按 Vuetify 落到 end', () => {
    expect(
      mount(timeline({ side: 'end' }))
        .find('[data-vt-part="timeline"]')
        .attributes('data-side')
    ).toBe('end')
    expect(
      mount(timeline({ side: 'start' }))
        .find('[data-vt-part="timeline"]')
        .attributes('data-side')
    ).toBe('start')

    const comfortable = mount(timeline({ density: 'comfortable' }))
    const comfortableRoot = comfortable.find('[data-vt-part="timeline"]')
    expect(comfortableRoot.attributes('data-density')).toBe('comfortable')
    expect(comfortableRoot.attributes('data-side')).toBe('end')

    const compact = mount(timeline({ density: 'compact' }))
    const compactRoot = compact.find('[data-vt-part="timeline"]')
    expect(compactRoot.attributes('data-density')).toBe('compact')
    expect(compactRoot.attributes('data-side')).toBe('end')

    const explicit = mount(timeline({ density: 'compact', side: 'start' }))
    expect(explicit.find('[data-vt-part="timeline"]').attributes('data-side')).toBe('start')

    const defaultDensity = mount(timeline({ density: 'default' }))
    expect(defaultDensity.find('[data-vt-part="timeline"]').attributes('data-side')).toBeUndefined()
  })

  it('direction / align / justify / truncateLine 钩子与 tag / 透传属性', () => {
    const wrapper = mount(
      timeline(
        {
          direction: 'horizontal',
          align: 'start',
          justify: 'center',
          truncateLine: 'both',
          tag: 'section'
        },
        [{ body: '卡片' }]
      )
    )
    const root = wrapper.find('[data-vt-part="timeline"]')
    expect(root.element.tagName).toBe('SECTION')
    expect(root.attributes('data-direction')).toBe('horizontal')
    expect(root.attributes('data-align')).toBe('start')
    expect(root.attributes('data-justify')).toBe('center')
    expect(root.attributes('data-truncate-line')).toBe('both')

    const withAttrs = mount(timeline({}, [{ body: '卡片' }]), {
      attrs: { class: 'extra-timeline', 'aria-label': '项目时间线', style: { maxWidth: '480px' } }
    })
    const attrRoot = withAttrs.find('[data-vt-part="timeline"]')
    expect(attrRoot.classes()).toContain('vt-timeline')
    expect(attrRoot.classes()).toContain('extra-timeline')
    expect(attrRoot.attributes('aria-label')).toBe('项目时间线')
    expect((attrRoot.element as HTMLElement).style.maxWidth).toBe('480px')
  })

  it('lineThickness / lineInset：数字与数字字符串按 px，自定义长度原样输出，条目可继承或覆盖', () => {
    const wrapper = mount(
      timeline({ lineThickness: '3', lineInset: 8 }, [
        { props: { size: 'small' }, body: '继承 inset' },
        { props: { lineInset: 0 }, body: '覆盖 inset' },
        { props: { lineInset: '19' }, body: '字符串 inset' }
      ])
    )
    const root = wrapper.find('[data-vt-part="timeline"]')
    expect(cssVar(root.element, '--vt-timeline-line-thickness')).toBe('3px')

    const items = wrapper.findAll('[data-vt-part="timeline-item"]')
    expect(cssVar(items[0].element, '--vt-timeline-dot-size')).toBe('26px')
    expect(cssVar(items[0].element, '--vt-timeline-line-inset')).toBe(
      'calc(var(--vt-timeline-dot-size) / 2 + 8px)'
    )
    expect(cssVar(items[1].element, '--vt-timeline-line-inset')).toBe('0px')
    expect(cssVar(items[2].element, '--vt-timeline-line-inset')).toBe(
      'calc(var(--vt-timeline-dot-size) / 2 + 19px)'
    )

    const custom = mount(timeline({ lineThickness: '0.5rem' }, [{ body: 'A' }]))
    expect(
      cssVar(custom.find('[data-vt-part="timeline"]').element, '--vt-timeline-line-thickness')
    ).toBe('0.5rem')
  })

  it('lineColor：语义色写入 data-line-color，自定义 CSS 颜色写入局部变量，不合法颜色忽略', () => {
    const semantic = mount(timeline({ lineColor: 'primary' }))
    const semanticRoot = semantic.find('[data-vt-part="timeline"]')
    expect(semanticRoot.attributes('data-line-color')).toBe('primary')
    expect(cssVar(semanticRoot.element, '--vt-timeline-line-color')).toBe('')

    const errorColor = mount(timeline({ lineColor: 'error' }))
    expect(errorColor.find('[data-vt-part="timeline"]').attributes('data-line-color')).toBe('error')

    const custom = mount(timeline({ lineColor: '#ff5500' }))
    const customRoot = custom.find('[data-vt-part="timeline"]')
    expect(customRoot.attributes('data-line-color')).toBeUndefined()
    expect(cssVar(customRoot.element, '--vt-timeline-line-color')).toBe('#ff5500')

    const invalid = mount(timeline({ lineColor: 'red' }))
    const invalidRoot = invalid.find('[data-vt-part="timeline"]')
    expect(invalidRoot.attributes('data-line-color')).toBeUndefined()
    expect(cssVar(invalidRoot.element, '--vt-timeline-line-color')).toBe('')
  })

  it('size：档位名输出 data-size，自定义数字 / 长度输出内联宽高并同步条目圆点尺寸变量', () => {
    const wrapper = mount(
      timeline({}, [
        { props: { size: 'x-small' }, body: 'xs' },
        { props: { size: 'small' }, body: 'sm' },
        { props: { size: 'large' }, body: 'lg' },
        { props: { size: 'x-large' }, body: 'xl' },
        { props: { size: 64 }, body: 'custom number' },
        { props: { size: '3rem' }, body: 'custom css' }
      ])
    )
    const dots = wrapper.findAll('[data-vt-part="timeline-divider-dot"]')
    expect(dots.map((dot) => dot.attributes('data-size'))).toEqual([
      'x-small',
      'small',
      'large',
      'x-large',
      undefined,
      undefined
    ])
    const customNumber = dots[4].element as HTMLElement
    expect(customNumber.style.width).toBe('64px')
    expect(customNumber.style.height).toBe('64px')
    const customCss = dots[5].element as HTMLElement
    expect(customCss.style.width).toBe('3rem')
    expect(customCss.style.height).toBe('3rem')

    const items = wrapper.findAll('[data-vt-part="timeline-item"]')
    expect(cssVar(items[0].element, '--vt-timeline-dot-size')).toBe('18px')
    expect(cssVar(items[1].element, '--vt-timeline-dot-size')).toBe('26px')
    expect(cssVar(items[4].element, '--vt-timeline-dot-size')).toBe('64px')
    expect(cssVar(items[5].element, '--vt-timeline-dot-size')).toBe('3rem')

    const timelineDefault = mount(timeline({ size: 'small' }, [{ body: '继承默认尺寸' }]))
    expect(
      timelineDefault.find('[data-vt-part="timeline-divider-dot"]').attributes('data-size')
    ).toBe('small')
  })

  it('dotColor：语义色映射 data-color，自定义颜色写入局部变量，条目优先于时间线默认值', () => {
    const semantic = mount(
      timeline({ dotColor: 'success' }, [
        { body: '继承' },
        { props: { dotColor: 'error' }, body: '覆盖' },
        { props: { dotColor: '#123456' }, body: '自定义' }
      ])
    )
    const innerDots = semantic.findAll('[data-vt-part="timeline-divider-inner-dot"]')
    expect(innerDots[0].attributes('data-color')).toBe('success')
    expect(innerDots[1].attributes('data-color')).toBe('error')
    expect(innerDots[2].attributes('data-color')).toBeUndefined()
    expect(cssVar(innerDots[2].element, '--vt-timeline-dot-color')).toBe('#123456')
    // 自定义颜色的条目不再继承父级语义色 data-color
    expect(cssVar(innerDots[1].element, '--vt-timeline-dot-color')).toBe('')
  })

  it('fillDot：默认不填充，条目与时间线默认值可继承，条目显式 false 覆盖父级 true', () => {
    const defaults = mount(timeline({}, [{ body: 'A' }]))
    expect(
      defaults.find('[data-vt-part="timeline-divider"]').attributes('data-fill-dot')
    ).toBeUndefined()

    const fromTimeline = mount(
      timeline({ fillDot: true }, [{ body: '继承' }, { props: { fillDot: false }, body: '关闭' }])
    )
    const dividers = fromTimeline.findAll('[data-vt-part="timeline-divider"]')
    expect(dividers[0].attributes('data-fill-dot')).toBe('true')
    expect(dividers[1].attributes('data-fill-dot')).toBeUndefined()

    const fromItem = mount(
      timeline({ fillDot: false }, [{ props: { fillDot: true }, body: '开启' }])
    )
    expect(fromItem.find('[data-vt-part="timeline-divider"]').attributes('data-fill-dot')).toBe(
      'true'
    )
  })

  it('hideDot：隐藏圆点与图标内容，保留前后连线', () => {
    const wrapper = mount(
      timeline({}, [
        {
          props: { hideDot: true, icon: 'tabler-check', dotColor: 'primary' },
          body: '无圆点'
        }
      ])
    )
    const divider = wrapper.find('[data-vt-part="timeline-divider"]')
    expect(divider.find('[data-vt-part="timeline-divider-dot"]').exists()).toBe(false)
    expect(divider.find('[data-vt-part="timeline-divider-inner-dot"]').exists()).toBe(false)
    expect(divider.find('.vt-icon').exists()).toBe(false)
    expect(divider.find('[data-vt-part="timeline-divider-before"]').exists()).toBe(true)
    expect(divider.find('[data-vt-part="timeline-divider-after"]').exists()).toBe(true)
  })

  it('icon / iconColor / #icon 插槽：默认渲染 VtIcon，颜色可继承，插槽优先于 icon 属性', () => {
    const wrapper = mount(
      timeline({ iconColor: 'info' }, [
        { props: { icon: 'tabler-check', size: 'small' }, body: '属性图标' },
        { props: { icon: 'tabler-check', iconColor: '#00aa55' }, body: '自定义颜色' },
        { props: { icon: 'tabler-check' }, iconSlot: true, body: '插槽图标' }
      ])
    )
    const innerDots = wrapper.findAll('[data-vt-part="timeline-divider-inner-dot"]')

    const inherited = innerDots[0].find('.vt-icon')
    expect(inherited.exists()).toBe(true)
    expect(inherited.find('svg').exists()).toBe(true)
    expect(inherited.attributes('data-vt-part')).toBe('icon')
    expect(inherited.attributes('data-color')).toBe('info')
    expect(inherited.attributes('data-size')).toBe('small')

    const custom = innerDots[1].find('.vt-icon')
    expect(custom.attributes('data-color')).toBeUndefined()
    expect(cssVar(custom.element, '--vt-icon-color')).toBe('#00aa55')

    expect(innerDots[2].find('.custom-icon').exists()).toBe(true)
    expect(innerDots[2].find('.custom-icon').text()).toBe('★')
    expect(innerDots[2].find('.vt-icon').exists()).toBe(false)
  })

  it('elevation：0 与越界值不输出阴影，1–24 写入 data-elevation 与阴影变量', () => {
    const wrapper = mount(
      timeline({}, [
        { props: { elevation: 0 }, body: '0' },
        { props: { elevation: 4 }, body: '4' },
        { props: { elevation: '24' }, body: '24' },
        { props: { elevation: 30 }, body: '越界' }
      ])
    )
    const dots = wrapper.findAll('[data-vt-part="timeline-divider-dot"]')
    expect(dots[0].attributes('data-elevation')).toBeUndefined()
    expect(cssVar(dots[0].element, '--vt-timeline-dot-elevation')).toBe('')
    expect(dots[1].attributes('data-elevation')).toBe('4')
    expect(cssVar(dots[1].element, '--vt-timeline-dot-elevation')).toBe('var(--vt-elevation-4)')
    expect(dots[2].attributes('data-elevation')).toBe('24')
    expect(cssVar(dots[2].element, '--vt-timeline-dot-elevation')).toBe('var(--vt-elevation-24)')
    expect(dots[3].attributes('data-elevation')).toBeUndefined()
  })

  it('opposite 插槽与 hideOpposite / compact：compact 不渲染对侧占位，hideOpposite 仅隐藏内容', () => {
    const defaultMount = mount(timeline({}, [{ body: '正文', opposite: '对侧' }]))
    const opposite = defaultMount.find('[data-vt-part="timeline-item-opposite"]')
    expect(opposite.exists()).toBe(true)
    expect(opposite.text()).toBe('对侧')

    const hiddenByItem = mount(
      timeline({ hideOpposite: false }, [
        { props: { hideOpposite: true }, body: '正文', opposite: '对侧' }
      ])
    )
    const hiddenOpposite = hiddenByItem.find('[data-vt-part="timeline-item-opposite"]')
    expect(hiddenOpposite.exists()).toBe(true)
    expect(hiddenOpposite.text()).toBe('')

    const hiddenByTimeline = mount(
      timeline({ hideOpposite: true }, [
        { body: '继承隐藏', opposite: '不显示' },
        { props: { hideOpposite: false }, body: '覆盖显示', opposite: '显示' }
      ])
    )
    const inherited = hiddenByTimeline.findAll('[data-vt-part="timeline-item-opposite"]')
    expect(inherited[0].text()).toBe('')
    expect(inherited[1].text()).toBe('显示')

    const compact = mount(timeline({ density: 'compact' }, [{ body: '紧凑', opposite: '对侧' }]))
    expect(compact.find('[data-vt-part="timeline-item-opposite"]').exists()).toBe(false)
    expect(compact.find('[data-vt-part="timeline-item-body"]').text()).toBe('紧凑')

    const comfortable = mount(
      timeline({}, [{ props: { density: 'compact' }, body: '条目紧凑', opposite: '对侧' }])
    )
    expect(comfortable.find('[data-vt-part="timeline-item-opposite"]').exists()).toBe(false)
  })

  it('reverse：输出 data-reverse，镜像 side（start ↔ end），不改变 DOM 顺序', () => {
    const explicit = mount(timeline({ side: 'end', reverse: true }, [{ body: 'A' }, { body: 'B' }]))
    const explicitRoot = explicit.find('[data-vt-part="timeline"]')
    expect(explicitRoot.attributes('data-reverse')).toBe('true')
    expect(explicitRoot.attributes('data-side')).toBe('start')
    expect(explicit.findAll('.item-body').map((node) => node.text())).toEqual(['A', 'B'])

    const explicitStart = mount(timeline({ side: 'start', reverse: true }))
    expect(explicitStart.find('[data-vt-part="timeline"]').attributes('data-side')).toBe('end')

    // density 非 default 的隐式 end 同样镜像为 start，避免落到显式 side 分支
    const comfort = mount(timeline({ density: 'comfortable', reverse: true }))
    expect(comfort.find('[data-vt-part="timeline"]').attributes('data-side')).toBe('start')

    // 默认交替布局不输出 data-side，由 CSS 的 data-reverse 钩子翻转奇偶
    const alternating = mount(timeline({ reverse: true }))
    const alternatingRoot = alternating.find('[data-vt-part="timeline"]')
    expect(alternatingRoot.attributes('data-reverse')).toBe('true')
    expect(alternatingRoot.attributes('data-side')).toBeUndefined()
  })
})

describe('VtTimeline 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('完整时间线（正文 / 对侧 / 图标插槽 / 语义圆点）通过 axe 检查', async () => {
    const wrapper = mount(
      timeline({ side: 'end', align: 'start', lineInset: 8, truncateLine: 'start' }, [
        {
          props: { dotColor: 'primary', size: 'small', icon: 'tabler-check' },
          body: '12 张发票已支付',
          opposite: '12 分钟前'
        },
        {
          props: { fillDot: true, dotColor: 'success', iconSlot: true },
          body: '客户会议已确认',
          opposite: '45 分钟前'
        }
      ]),
      { attachTo: document.body }
    )
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 渲染输出完整结构，客户端 hydrate 无 mismatch 警告', async () => {
    const App = defineComponent({
      render: () =>
        h(
          VtTimeline,
          {
            side: 'end',
            align: 'start',
            density: 'compact',
            lineThickness: 3,
            lineColor: 'primary',
            truncateLine: 'both'
          },
          {
            default: () => [
              h(
                VtTimelineItem,
                { dotColor: 'success', size: 'small', fillDot: true },
                {
                  default: () => 'SSR item',
                  icon: () => h('span', { class: 'slot-icon' }, '★')
                }
              ),
              h(
                VtTimelineItem,
                { icon: 'tabler-check', elevation: 2 },
                { default: () => 'SSR icon', opposite: () => 'opposite' }
              )
            ]
          }
        )
    })

    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-timeline')
    expect(html).toContain('data-vt-part="timeline"')
    expect(html).toContain('data-direction="vertical"')
    expect(html).toContain('data-align="start"')
    expect(html).toContain('data-density="compact"')
    expect(html).toContain('data-side="end"')
    expect(html).toContain('data-truncate-line="both"')
    expect(html).toContain('data-line-color="primary"')
    expect(html).toContain('--vt-timeline-line-thickness:3px')
    expect(html).toContain('data-vt-part="timeline-item"')
    expect(html).toContain('data-vt-part="timeline-divider-before"')
    expect(html).toContain('data-vt-part="timeline-divider-after"')
    expect(html).toContain('data-fill-dot="true"')
    expect(html).toContain('data-size="small"')
    expect(html).toContain('data-color="success"')
    expect(html).toContain('data-elevation="2"')
    expect(html).toContain('slot-icon')
    expect(html).toContain('<svg')
    expect(html).toContain('SSR icon')
    expect(html).not.toContain('timeline-item-opposite')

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

describe('timeline.css 令牌规范', () => {
  const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
  const timelineCss = readFileSync(resolve(stylesDir, 'timeline.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  )
  const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')

  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(timelineCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(timelineCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...timelineCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-timeline-')) continue // 组件局部变量
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('还原 Vuetify 网格结构、data-* 钩子与圆点档位尺寸', () => {
    expect(timelineCss).toMatch(/\.vt-timeline\s*\{[^}]*display:\s*grid/s)
    expect(timelineCss).toMatch(/\.vt-timeline-item\s*\{[^}]*display:\s*contents/s)
    expect(timelineCss).toMatch(
      /\.vt-timeline\[data-direction='vertical'\]\s*\{[^}]*row-gap:\s*16px/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline\[data-direction='horizontal'\]\s*\{[^}]*grid-column-gap:\s*16px/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline\[data-direction='vertical'\]\[data-justify='center'\]\s*\{[^}]*grid-template-columns:\s*minmax\(auto, 50%\) min-content minmax\(auto, 50%\)/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline\[data-direction='vertical'\]\[data-density='compact'\]\[data-side='end'\]\s*\{[^}]*grid-template-columns:\s*0 min-content auto/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline\[data-direction='vertical'\]\[data-side='end'\]\s+\.vt-timeline-item\s+\.vt-timeline-item__body\s*\{[^}]*grid-column:\s*3/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline-divider__dot\[data-size='x-small'\]\s*\{[^}]*width:\s*18px/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline-divider\[data-fill-dot='true'\]\s+\.vt-timeline-divider__inner-dot\s*\{[^}]*width:\s*inherit/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline\[data-truncate-line='both'\]\s+\.vt-timeline-item:first-child\s+\.vt-timeline-divider__before\s*\{[^}]*display:\s*none/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline\[data-line-color='primary'\]\s*\{[^}]*--vt-timeline-line-color:\s*var\(--vt-color-primary\)/s
    )
    expect(timelineCss).toMatch(
      /\.vt-timeline-divider__inner-dot\[data-color='success'\]\s*\{[^}]*--vt-timeline-dot-color:\s*var\(--vt-color-success\)/s
    )
  })
})
