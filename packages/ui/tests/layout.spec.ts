import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import {
  VtAppBar,
  VtAppBarTitle,
  VtLayout,
  VtMain,
  VtNavigationDrawer,
  VtToolbar,
  VtToolbarItems,
  VtToolbarTitle
} from '../src'
import { getForeground } from '../src/utils/color'

describe('VtLayout 根元素与钩子（默认皮肤）', () => {
  it('默认渲染 div 与 data-vt-part=layout，不带 fullHeight / overlay / hasBg 钩子', () => {
    const wrapper = mount(VtLayout, {
      slots: { default: () => '页面' },
      attrs: { class: 'page-shell', 'data-testid': 'layout', id: 'app' }
    })
    const root = wrapper.find('.vt-layout')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('data-vt-part')).toBe('layout')
    expect(root.attributes('data-full-height')).toBeUndefined()
    expect(root.attributes('data-overlay')).toBeUndefined()
    expect(root.attributes('data-has-bg')).toBeUndefined()
    expect(root.classes()).toContain('page-shell')
    expect(root.attributes('data-testid')).toBe('layout')
    expect(root.attributes('id')).toBe('app')
    expect(root.text()).toBe('页面')
  })

  it('fullHeight / overlay / hasBg 输出对应 data-* 钩子', () => {
    const wrapper = mount(VtLayout, {
      props: { fullHeight: true, overlay: true, hasBg: true },
      slots: { default: () => '全屏' }
    })
    const root = wrapper.find('.vt-layout')
    expect(root.attributes('data-full-height')).toBe('')
    expect(root.attributes('data-overlay')).toBe('')
    expect(root.attributes('data-has-bg')).toBe('')
  })
})

describe('VtMain 根元素与 scrollable', () => {
  it('默认渲染 main、role="main"、data-scrollable，并把插槽放进 __scroller', () => {
    const wrapper = mount(VtMain, { slots: { default: () => '正文' } })
    const root = wrapper.find('.vt-main')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('MAIN')
    expect(root.attributes('data-vt-part')).toBe('main')
    expect(root.attributes('role')).toBe('main')
    expect(root.attributes('data-scrollable')).toBe('')

    const scroller = root.find('.vt-main__scroller')
    expect(scroller.exists()).toBe(true)
    expect(scroller.attributes('data-vt-part')).toBe('main-scroller')
    expect(scroller.text()).toBe('正文')
  })

  it('VtLayout 内非 temporary 抽屉把宽度写给 VtMain 的 --vt-layout-* 内边距', async () => {
    const Harness = defineComponent({
      setup() {
        const open = ref(true)
        return () =>
          h(
            VtLayout,
            {},
            {
              default: () => [
                h(
                  VtNavigationDrawer,
                  { modelValue: open.value, location: 'start', width: 360 },
                  { default: () => '侧栏' }
                ),
                h(
                  VtNavigationDrawer,
                  { modelValue: open.value, location: 'end', width: 300 },
                  { default: () => '右侧' }
                ),
                h(
                  VtNavigationDrawer,
                  { modelValue: open.value, location: 'start', width: 999, temporary: true },
                  { default: () => '临时' }
                ),
                h(VtMain, {}, { default: () => '正文' })
              ]
            }
          )
      }
    })
    const wrapper = mount(Harness)
    await nextTick()
    const main = wrapper.find('.vt-main').element as HTMLElement
    expect(main.style.getPropertyValue('--vt-layout-left')).toBe('360px')
    expect(main.style.getPropertyValue('--vt-layout-right')).toBe('300px')
    expect(main.style.getPropertyValue('--vt-layout-top')).toBe('0px')
    expect(main.style.getPropertyValue('--vt-layout-bottom')).toBe('0px')
    wrapper.unmount()
  })

  it('VtMain 不在 VtLayout 内时不写布局变量', () => {
    const wrapper = mount(VtMain, { slots: { default: () => '正文' } })
    const main = wrapper.find('.vt-main').element as HTMLElement
    expect(main.getAttribute('style')).toBeNull()
  })

  it('scrollable=false 直接输出插槽；role 可被外部覆盖，tag 可替换', () => {
    const wrapper = mount(VtMain, {
      props: { scrollable: false, tag: 'section' },
      attrs: { role: 'region' },
      slots: { default: () => '内容' }
    })
    const root = wrapper.find('.vt-main')
    expect(root.element.tagName).toBe('SECTION')
    expect(root.attributes('role')).toBe('region')
    expect(root.attributes('data-scrollable')).toBeUndefined()
    expect(root.find('.vt-main__scroller').exists()).toBe(false)
    expect(root.text()).toBe('内容')
  })
})

describe('VtToolbar 默认值、阴影与密度', () => {
  it('默认 header / toolbar 钩子 / density default / elevation 0 / 内容高度 64px', () => {
    const wrapper = mount(VtToolbar, { slots: { default: () => '工具' } })
    const root = wrapper.find('.vt-toolbar')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('HEADER')
    expect(root.attributes('data-vt-part')).toBe('toolbar')
    expect(root.attributes('data-density')).toBe('default')
    expect(root.attributes('data-elevation')).toBe('0')
    expect(root.attributes('data-flat')).toBeUndefined()
    expect(root.attributes('data-color')).toBeUndefined()
    expect(root.attributes('data-border')).toBeUndefined()
    expect(root.attributes('role')).toBeUndefined()

    const el = root.element as HTMLElement
    expect(el.style.getPropertyValue('--vt-toolbar-elevation')).toBe('none')
    expect(el.style.backgroundColor).toBe('')

    const content = root.find('.vt-toolbar__content')
    expect(content.exists()).toBe(true)
    expect(content.attributes('data-vt-part')).toBe('toolbar-content')
    expect((content.element as HTMLElement).style.height).toBe('64px')
  })

  it('elevation 0–24 映射到阴影令牌，flat 恒为 0，越界回退 0', () => {
    const elevated = mount(VtToolbar, { props: { elevation: 4, flat: false } })
    const el = elevated.find('.vt-toolbar').element as HTMLElement
    expect(elevated.find('.vt-toolbar').attributes('data-elevation')).toBe('4')
    expect(el.style.getPropertyValue('--vt-toolbar-elevation')).toBe('var(--vt-elevation-4)')

    const flat = mount(VtToolbar, { props: { elevation: 4, flat: true } })
    expect(flat.find('.vt-toolbar').attributes('data-elevation')).toBe('0')
    expect(flat.find('.vt-toolbar').attributes('data-flat')).toBe('')
    expect(
      (flat.find('.vt-toolbar').element as HTMLElement).style.getPropertyValue(
        '--vt-toolbar-elevation'
      )
    ).toBe('none')

    const invalid = mount(VtToolbar, { props: { elevation: 30 } })
    expect(invalid.find('.vt-toolbar').attributes('data-elevation')).toBe('0')
  })

  it('density 扣减内容高度：comfortable -8px、compact -16px，支持自定义 height', () => {
    const comfortable = mount(VtToolbar, { props: { density: 'comfortable', height: 80 } })
    expect(comfortable.find('.vt-toolbar').attributes('data-density')).toBe('comfortable')
    expect((comfortable.find('.vt-toolbar__content').element as HTMLElement).style.height).toBe(
      '72px'
    )

    const compact = mount(VtToolbar, { props: { density: 'compact', height: '4rem' } })
    expect(compact.find('.vt-toolbar').attributes('data-density')).toBe('compact')
    expect((compact.find('.vt-toolbar__content').element as HTMLElement).style.height).toBe(
      'calc(4rem - 16px)'
    )
  })

  it('语义色走 data-color（不写内联色）；任意 CSS 色作背景并按 getForeground 选前景', () => {
    const semantic = mount(VtToolbar, { props: { color: 'success' } })
    const semanticEl = semantic.find('.vt-toolbar').element as HTMLElement
    expect(semantic.find('.vt-toolbar').attributes('data-color')).toBe('success')
    expect(semanticEl.style.backgroundColor).toBe('')
    expect(semanticEl.style.color).toBe('')

    const custom = mount(VtToolbar, { props: { color: '#ffffff' } })
    const customEl = custom.find('.vt-toolbar').element as HTMLElement
    expect(custom.find('.vt-toolbar').attributes('data-color')).toBeUndefined()
    expect(['#ffffff', 'rgb(255, 255, 255)']).toContain(customEl.style.backgroundColor)
    expect(customEl.style.color).toBe(getForeground('#ffffff') ?? '')

    const translucent = mount(VtToolbar, { props: { color: 'rgba(0, 0, 0, 0.2)' } })
    const translucentEl = translucent.find('.vt-toolbar').element as HTMLElement
    expect(translucent.find('.vt-toolbar').attributes('data-color')).toBeUndefined()
    expect(translucentEl.style.backgroundColor).toBe('rgba(0, 0, 0, 0.2)')
    expect(translucentEl.style.color).toBe('')

    const unknown = mount(VtToolbar, { props: { color: 'brand-accent' } })
    expect((unknown.find('.vt-toolbar').element as HTMLElement).style.backgroundColor).toBe('')
  })

  it('border 支持布尔 / 宽度 / 关键字，false / 0 不输出钩子', () => {
    const thin = mount(VtToolbar, { props: { border: true } })
    expect(thin.find('.vt-toolbar').attributes('data-border')).toBe('')
    expect(
      (thin.find('.vt-toolbar').element as HTMLElement).style.getPropertyValue(
        '--vt-toolbar-border-width'
      )
    ).toBe('thin')

    const px = mount(VtToolbar, { props: { border: 2 } })
    expect(
      (px.find('.vt-toolbar').element as HTMLElement).style.getPropertyValue(
        '--vt-toolbar-border-width'
      )
    ).toBe('2px')

    const medium = mount(VtToolbar, { props: { border: 'medium' } })
    expect(medium.find('.vt-toolbar').attributes('data-border')).toBe('')
    expect(
      (medium.find('.vt-toolbar').element as HTMLElement).style.getPropertyValue(
        '--vt-toolbar-border-width'
      )
    ).toBe('medium')

    const off = mount(VtToolbar, { props: { border: false } })
    expect(off.find('.vt-toolbar').attributes('data-border')).toBeUndefined()
  })

  it('插槽：prepend / title（属性与 #title 插槽）/ default / append，空标题不渲染', () => {
    const wrapper = mount(VtToolbar, {
      props: { title: '属性标题' },
      slots: {
        prepend: () => '前',
        default: () => '中',
        append: () => '后'
      }
    })
    const root = wrapper.find('.vt-toolbar')
    expect(root.find('.vt-toolbar__prepend').attributes('data-vt-part')).toBe('toolbar-prepend')
    expect(root.find('.vt-toolbar__append').attributes('data-vt-part')).toBe('toolbar-append')
    expect(root.text()).toContain('属性标题')
    const title = root.find('.vt-toolbar-title')
    expect(title.exists()).toBe(true)
    expect(title.attributes('data-vt-part')).toBe('toolbar-title')
    expect(title.text()).toBe('属性标题')
    expect(root.text().indexOf('前')).toBeLessThan(root.text().indexOf('属性标题'))
    expect(root.text().indexOf('属性标题')).toBeLessThan(root.text().indexOf('中'))

    const slotTitle = mount(VtToolbar, {
      props: { title: '属性标题' },
      slots: { title: () => '插槽标题' }
    })
    expect(slotTitle.find('.vt-toolbar-title').text()).toBe('插槽标题')
    expect(slotTitle.text()).not.toContain('属性标题')

    const bare = mount(VtToolbar, { props: { title: '' } })
    expect(bare.find('.vt-toolbar-title').exists()).toBe(false)
    expect(bare.find('.vt-toolbar__prepend').exists()).toBe(false)
    expect(bare.find('.vt-toolbar__append').exists()).toBe(false)
  })
})

describe('VtAppBar 默认值、位置与样式', () => {
  it('默认 header / role banner / data-vt-part=app-bar / location top / elevation 2 / 高度 64px', () => {
    const wrapper = mount(VtAppBar, { slots: { default: () => '顶栏' } })
    const root = wrapper.find('.vt-app-bar')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('HEADER')
    expect(root.attributes('data-vt-part')).toBe('app-bar')
    expect(root.attributes('role')).toBe('banner')
    expect(root.attributes('data-location')).toBe('top')
    expect(root.attributes('data-density')).toBe('default')
    expect(root.attributes('data-elevation')).toBe('2')
    expect(root.attributes('data-order')).toBeUndefined()
    expect(root.attributes('data-flat')).toBeUndefined()
    expect(root.attributes('data-absolute')).toBeUndefined()
    expect(root.attributes('data-floating')).toBeUndefined()
    expect(root.attributes('data-border')).toBeUndefined()
    expect(root.classes()).toContain('vt-toolbar')

    const el = root.element as HTMLElement
    expect(el.style.getPropertyValue('--vt-toolbar-elevation')).toBe('var(--vt-elevation-2)')
    expect(el.style.order).toBe('')
    expect((root.find('.vt-toolbar__content').element as HTMLElement).style.height).toBe('64px')
  })

  it('flat 去掉阴影，elevation 覆盖默认 2，越界回退 2', () => {
    const flat = mount(VtAppBar, { props: { flat: true, elevation: 6 } })
    expect(flat.find('.vt-app-bar').attributes('data-elevation')).toBe('0')
    expect(flat.find('.vt-app-bar').attributes('data-flat')).toBe('')
    expect(
      (flat.find('.vt-app-bar').element as HTMLElement).style.getPropertyValue(
        '--vt-toolbar-elevation'
      )
    ).toBe('none')

    const elevated = mount(VtAppBar, { props: { elevation: 6 } })
    expect(elevated.find('.vt-app-bar').attributes('data-elevation')).toBe('6')
    expect(
      (elevated.find('.vt-app-bar').element as HTMLElement).style.getPropertyValue(
        '--vt-toolbar-elevation'
      )
    ).toBe('var(--vt-elevation-6)')

    const invalid = mount(VtAppBar, { props: { elevation: 42 } })
    expect(invalid.find('.vt-app-bar').attributes('data-elevation')).toBe('2')
  })

  it('location bottom、order、absolute、floating、density 与 height', () => {
    const wrapper = mount(VtAppBar, {
      props: {
        location: 'bottom',
        order: 3,
        absolute: true,
        floating: true,
        density: 'compact',
        height: 72
      },
      attrs: { role: 'navigation' }
    })
    const root = wrapper.find('.vt-app-bar')
    expect(root.attributes('data-location')).toBe('bottom')
    expect(root.attributes('data-order')).toBe('3')
    expect(root.attributes('role')).toBe('navigation')
    expect(root.attributes('data-absolute')).toBe('')
    expect(root.attributes('data-floating')).toBe('')
    expect(root.attributes('data-density')).toBe('compact')
    expect((root.element as HTMLElement).style.order).toBe('3')
    expect((root.find('.vt-toolbar__content').element as HTMLElement).style.height).toBe('56px')
  })

  it('语义色与任意 CSS 色处理同 VtToolbar（data-color / 内联背景与前景）', () => {
    const semantic = mount(VtAppBar, { props: { color: 'primary' } })
    expect(semantic.find('.vt-app-bar').attributes('data-color')).toBe('primary')
    expect((semantic.find('.vt-app-bar').element as HTMLElement).style.backgroundColor).toBe('')

    const custom = mount(VtAppBar, { props: { color: '#000000' } })
    const el = custom.find('.vt-app-bar').element as HTMLElement
    expect(custom.find('.vt-app-bar').attributes('data-color')).toBeUndefined()
    expect(['#000000', 'rgb(0, 0, 0)']).toContain(el.style.backgroundColor)
    expect(el.style.color).toBe(getForeground('#000000') ?? '')
  })

  it('插槽：prepend / title 属性 / #title 插槽 / default / append', () => {
    const wrapper = mount(VtAppBar, {
      props: { title: '后台' },
      slots: {
        prepend: () => '菜单',
        default: () => '操作',
        append: () => '头像'
      }
    })
    const root = wrapper.find('.vt-app-bar')
    expect(root.find('.vt-app-bar-title').attributes('data-vt-part')).toBe('app-bar-title')
    expect(root.find('.vt-app-bar-title').text()).toBe('后台')
    expect(root.find('.vt-toolbar__prepend').attributes('data-vt-part')).toBe('app-bar-prepend')
    expect(root.find('.vt-toolbar__append').attributes('data-vt-part')).toBe('app-bar-append')
    expect(root.text()).toContain('操作')

    const slotTitle = mount(VtAppBar, {
      props: { title: '旧标题' },
      slots: { title: () => '新标题' }
    })
    expect(slotTitle.find('.vt-app-bar-title').text()).toBe('新标题')
    expect(slotTitle.text()).not.toContain('旧标题')

    const bare = mount(VtAppBar)
    expect(bare.find('.vt-app-bar-title').exists()).toBe(false)
  })
})

describe('VtToolbarTitle / VtAppBarTitle / VtToolbarItems', () => {
  it('标题组件默认 div 与独立部件钩子，支持 text / 默认插槽 / 自定义 tag', () => {
    const toolbarTitle = mount(VtToolbarTitle, { props: { text: '标题' } })
    const toolbarRoot = toolbarTitle.find('.vt-toolbar-title')
    expect(toolbarRoot.element.tagName).toBe('DIV')
    expect(toolbarRoot.attributes('data-vt-part')).toBe('toolbar-title')
    expect(toolbarRoot.find('.vt-toolbar-title__placeholder').text()).toBe('标题')
    expect(toolbarRoot.text()).toBe('标题')

    const appBarTitle = mount(VtAppBarTitle, {
      props: { tag: 'h2' },
      slots: { default: () => '自定义' },
      attrs: { id: 'page-title' }
    })
    const appBarRoot = appBarTitle.find('.vt-app-bar-title')
    expect(appBarRoot.element.tagName).toBe('H2')
    expect(appBarRoot.attributes('data-vt-part')).toBe('app-bar-title')
    expect(appBarRoot.classes()).toContain('vt-toolbar-title')
    expect(appBarRoot.attributes('id')).toBe('page-title')
    expect(appBarRoot.text()).toBe('自定义')

    const empty = mount(VtToolbarTitle)
    expect(empty.find('.vt-toolbar-title__placeholder').exists()).toBe(false)
    const emptyAppBar = mount(VtAppBarTitle)
    expect(emptyAppBar.find('.vt-toolbar-title__placeholder').exists()).toBe(false)
  })

  it('VtToolbarItems 输出 toolbar-items 钩子并透传属性', () => {
    const wrapper = mount(VtToolbarItems, {
      slots: { default: () => '按钮组' },
      attrs: { class: 'actions', role: 'group', 'aria-label': '工具栏操作' }
    })
    const root = wrapper.find('.vt-toolbar-items')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('toolbar-items')
    expect(root.classes()).toContain('actions')
    expect(root.attributes('role')).toBe('group')
    expect(root.attributes('aria-label')).toBe('工具栏操作')
    expect(root.text()).toBe('按钮组')
  })
})

describe('布局壳子 SSR、无障碍与样式规范', () => {
  it('SSR renderToString 输出全部布局钩子与默认属性', async () => {
    const app = createSSRApp({
      render: () =>
        h(
          VtLayout,
          { fullHeight: true, hasBg: true },
          {
            default: () => [
              h(
                VtAppBar,
                { title: '后台' },
                {
                  append: () => h(VtToolbarItems, null, { default: () => '头像' })
                }
              ),
              h(VtMain, null, {
                default: () => [
                  h(
                    VtToolbar,
                    { color: 'primary' },
                    {
                      default: () => h(VtToolbarTitle, { text: '概览' })
                    }
                  )
                ]
              })
            ]
          }
        )
    })
    const html = await renderToString(app)
    expect(html).toContain('data-vt-part="layout"')
    expect(html).toContain('data-full-height')
    expect(html).toContain('data-has-bg')
    expect(html).toContain('data-vt-part="app-bar"')
    expect(html).toContain('role="banner"')
    expect(html).toContain('data-vt-part="app-bar-title"')
    expect(html).toContain('data-vt-part="toolbar-items"')
    expect(html).toContain('data-vt-part="main"')
    expect(html).toContain('role="main"')
    expect(html).toContain('data-scrollable')
    expect(html).toContain('data-vt-part="toolbar"')
    expect(html).toContain('data-color="primary"')
    expect(html).toContain('data-vt-part="toolbar-title"')
    expect(html).toContain('--vt-toolbar-elevation:var(--vt-elevation-2)')
  })

  const axeRules = { rules: { region: { enabled: false } } }

  it('后台布局壳（AppBar + Main + Toolbar）通过 axe 检查', async () => {
    const wrapper = mount({
      components: { VtLayout, VtMain, VtAppBar, VtToolbar, VtToolbarTitle, VtToolbarItems },
      template: `
        <VtLayout full-height has-bg>
          <VtAppBar title="后台">
            <template #append>
              <VtToolbarItems><button type="button">退出</button></VtToolbarItems>
            </template>
          </VtAppBar>
          <VtMain>
            <h1>概览</h1>
            <VtToolbar color="primary" :elevation="2">
              <VtToolbarTitle>本节工具</VtToolbarTitle>
              <template #append>
                <VtToolbarItems><button type="button">新建</button></VtToolbarItems>
              </template>
            </VtToolbar>
            <p>页面内容</p>
          </VtMain>
        </VtLayout>
      `
    })
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
  })

  it('layout.css 不写具体色值，引用的 --vt-* 令牌都有定义或为组件局部变量', () => {
    const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
    const raw = readFileSync(resolve(stylesDir, 'layout.css'), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    )
    expect(raw).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(raw).not.toMatch(/\brgba?\(/)
    expect(raw).not.toMatch(/\bhsla?\(/)

    const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
    const local = [
      '--vt-toolbar-bg',
      '--vt-toolbar-fg',
      '--vt-toolbar-elevation',
      '--vt-toolbar-border-width',
      '--vt-layout-appbar-z-index',
      '--vt-layout-left',
      '--vt-layout-right',
      '--vt-layout-top',
      '--vt-layout-bottom'
    ]
    const referenced = Array.from(raw.matchAll(/var\((--vt-[\w-]+)/g), (m) => m[1])
    const undefinedTokens = Array.from(new Set(referenced)).filter(
      (name) => !local.includes(name) && !tokensCss.includes(`${name}:`)
    )
    expect(undefinedTokens).toEqual([])
  })
})
