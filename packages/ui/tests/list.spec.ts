import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import {
  VtIcon,
  VtList,
  VtListGroup,
  VtListItem,
  VtListItemAction,
  VtListItemSubtitle,
  VtListItemTitle,
  VtListSubheader
} from '../src'

const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
const listCss = readFileSync(resolve(stylesDir, 'list.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
)
const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')
const indexCss = readFileSync(resolve(stylesDir, 'index.css'), 'utf8')

function listItem(props: Record<string, unknown>, slots: Record<string, () => unknown> = {}) {
  return h(VtListItem, props, slots)
}

function group(value: unknown, title: string, children: ReturnType<typeof h>[]) {
  return h(VtListGroup, { value, title }, { default: () => children })
}

describe('VtList（默认皮肤）', () => {
  it('默认 density=compact、color=primary，输出 vt-list 类与 list 部件钩子', () => {
    const wrapper = mount(VtList, {
      slots: { default: () => listItem({ title: '收件箱', value: 'inbox' }) }
    })
    const root = wrapper.find('.vt-list')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('list')
    expect(root.attributes('data-density')).toBe('compact')
    expect(root.attributes('data-color')).toBe('primary')
    expect(root.attributes('data-lines')).toBe('one')
    expect(root.attributes('role')).toBe('list')
    expect(root.attributes('tabindex')).toBe('0')
    expect(root.find('.vt-list-item').exists()).toBe(true)
  })

  it('tag / role / aria-label / nav / lines / disabled 透传', () => {
    const wrapper = mount(VtList, {
      props: { tag: 'nav', role: 'navigation', nav: true, lines: 'two', disabled: true },
      attrs: { 'aria-label': '主导航' }
    })
    const root = wrapper.find('.vt-list')
    expect(root.element.tagName).toBe('NAV')
    expect(root.attributes('role')).toBe('navigation')
    expect(root.attributes('aria-label')).toBe('主导航')
    expect(root.attributes('data-nav')).toBe('')
    expect(root.attributes('data-lines')).toBe('two')
    expect(root.attributes('data-disabled')).toBe('')
    expect(root.attributes('tabindex')).toBe('-1')
    expect(root.attributes('aria-disabled')).toBe('true')
  })

  it('点击列表项更新选中：defaultSelected 高亮、单选、mandatory 不取消唯一项', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtList, {
      props: { defaultSelected: ['b'], 'onUpdate:selected': onUpdate },
      slots: {
        default: () => [listItem({ title: 'A', value: 'a' }), listItem({ title: 'B', value: 'b' })]
      }
    })
    const items = wrapper.findAll('.vt-list-item')
    expect(items[1].attributes('data-active')).toBe('')
    expect(items[1].attributes('aria-current')).toBe('true')

    await items[0].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['a'])
    expect(items[0].attributes('data-active')).toBe('')
    expect(items[1].attributes('data-active')).toBeUndefined()

    const mandatory = mount(VtList, {
      props: { defaultSelected: ['a'], mandatory: true, 'onUpdate:selected': onUpdate },
      slots: { default: () => listItem({ title: 'A', value: 'a' }) }
    })
    const only = mandatory.find('.vt-list-item')
    await only.trigger('click')
    expect(only.attributes('data-active')).toBe('')
  })

  it('v-model:selected 受控：以 prop 为准，交互只 emit 新数组', async () => {
    const onUpdate = vi.fn()
    const selected = ref<unknown[]>(['a'])
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              VtList,
              {
                selected: selected.value,
                'onUpdate:selected': (value: unknown[]) => {
                  onUpdate(value)
                  selected.value = value
                }
              },
              {
                default: () => [
                  listItem({ title: 'A', value: 'a' }),
                  listItem({ title: 'B', value: 'b' })
                ]
              }
            )
        }
      })
    )
    const items = wrapper.findAll('.vt-list-item')
    await items[1].trigger('click')
    await nextTick()
    expect(onUpdate).toHaveBeenCalledWith(['b'])
    expect(items[0].attributes('data-active')).toBeUndefined()
    expect(items[1].attributes('data-active')).toBe('')
  })
})

describe('VtListItem 结构与插槽', () => {
  it('title / subtitle props 与同名插槽渲染在 content 区，默认插槽排在后面', () => {
    const fromProps = mount(VtList, {
      slots: {
        default: () =>
          listItem(
            { title: '标题', subtitle: '副标题', value: 'a' },
            {
              default: () => h('span', { class: 'extra' }, '附加内容')
            }
          )
      }
    })
    const item = fromProps.find('.vt-list-item')
    const content = item.find('.vt-list-item__content')
    const title = content.find('.vt-list-item__title')
    const subtitle = content.find('.vt-list-item__subtitle')
    expect(title.attributes('data-vt-part')).toBe('list-item-title')
    expect(title.text()).toBe('标题')
    expect(subtitle.attributes('data-vt-part')).toBe('list-item-subtitle')
    expect(subtitle.text()).toBe('副标题')
    expect(content.find('.extra').text()).toBe('附加内容')
    expect(content.html().indexOf('vt-list-item__title')).toBeLessThan(
      content.html().indexOf('vt-list-item__subtitle')
    )

    const fromSlots = mount(VtList, {
      slots: {
        default: () =>
          listItem(
            { value: 'a' },
            {
              title: () => h('strong', { class: 'my-title' }, '插槽标题'),
              subtitle: () => h('em', { class: 'my-subtitle' }, '插槽副标题')
            }
          )
      }
    })
    expect(fromSlots.find('.vt-list-item__title .my-title').text()).toBe('插槽标题')
    expect(fromSlots.find('.vt-list-item__subtitle .my-subtitle').text()).toBe('插槽副标题')
  })

  it('prepend / append 插槽与图标：用 VtIcon 示例，两侧都有 spacer', () => {
    const wrapper = mount(VtList, {
      slots: {
        default: () =>
          listItem(
            { title: '收件箱', value: 'inbox' },
            {
              prepend: () => h(VtIcon, { icon: 'tabler-inbox', class: 'prepend-icon' }),
              append: () => h('span', { class: 'badge' }, '3')
            }
          )
      }
    })
    const item = wrapper.find('.vt-list-item')
    const prepend = item.find('.vt-list-item__prepend')
    const append = item.find('.vt-list-item__append')
    expect(prepend.find('.vt-icon.prepend-icon').exists()).toBe(true)
    expect(prepend.find('.vt-list-item__spacer').exists()).toBe(true)
    expect(append.find('.badge').text()).toBe('3')
    expect(append.find('.vt-list-item__spacer').exists()).toBe(true)
    expect(item.find('.vt-list-item__content .vt-list-item__title').text()).toBe('收件箱')
  })

  it('prependIcon / appendIcon 渲染 VtIcon；不传时不输出对应栏', () => {
    const wrapper = mount(VtList, {
      slots: {
        default: () =>
          listItem({
            title: '设置',
            value: 'settings',
            prependIcon: 'tabler-settings',
            appendIcon: 'tabler-chevron-right'
          })
      }
    })
    const item = wrapper.find('.vt-list-item')
    expect(item.find('.vt-list-item__prepend .vt-icon').exists()).toBe(true)
    expect(item.find('.vt-list-item__append .vt-icon').exists()).toBe(true)

    const plain = mount(VtList, {
      slots: { default: () => listItem({ title: '纯文本', value: 'text' }) }
    })
    expect(plain.find('.vt-list-item__prepend').exists()).toBe(false)
    expect(plain.find('.vt-list-item__append').exists()).toBe(false)
  })

  it('VtListItemTitle / VtListItemSubtitle 可独立使用并支持 tag', () => {
    const wrapper = mount(VtList, {
      slots: {
        default: () => [
          h(VtListItemTitle, { tag: 'h3' }, () => '独立标题'),
          h(VtListItemSubtitle, null, () => '独立副标题')
        ]
      }
    })
    expect(wrapper.find('h3.vt-list-item-title').text()).toBe('独立标题')
    expect(wrapper.find('.vt-list-item-subtitle').text()).toBe('独立副标题')
    expect(wrapper.find('h3.vt-list-item-title').attributes('data-vt-part')).toBe('list-item-title')
  })

  it('VtListItemAction 用 start / end 标记放置区域', () => {
    const wrapper = mount(VtList, {
      slots: {
        default: () => [
          h(VtListItemAction, { start: true }, () => h('button', { class: 'start-btn' }, '前')),
          h(VtListItemAction, { end: true }, () => h('span', { class: 'end-action' }, '后'))
        ]
      }
    })
    const start = wrapper.find('.vt-list-item-action[data-start]')
    const end = wrapper.find('.vt-list-item-action[data-end]')
    expect(start.attributes('data-vt-part')).toBe('list-item-action')
    expect(start.find('.start-btn').text()).toBe('前')
    expect(end.find('.end-action').text()).toBe('后')
  })

  it('VtListSubheader：title / 默认插槽、inset / sticky / color 钩子与 __text 包裹', () => {
    const wrapper = mount(VtList, {
      props: { nav: true },
      slots: {
        default: () => [
          h(VtListSubheader, { title: '导航', inset: true, sticky: true, color: 'primary' }),
          h(VtListSubheader, null, () => '自定义分组标题')
        ]
      }
    })
    const subheaders = wrapper.findAll('.vt-list-subheader')
    expect(subheaders[0].attributes('data-vt-part')).toBe('list-subheader')
    expect(subheaders[0].attributes('data-inset')).toBe('')
    expect(subheaders[0].attributes('data-sticky')).toBe('')
    expect(subheaders[0].attributes('data-color')).toBe('primary')
    expect(subheaders[0].find('.vt-list-subheader__text').text()).toBe('导航')
    expect(subheaders[1].find('.vt-list-subheader__text').text()).toBe('自定义分组标题')
  })

  it('density / lines / nav 从 VtList 继承，项级可覆盖', () => {
    const wrapper = mount(VtList, {
      props: { density: 'comfortable', lines: 'two', nav: true },
      slots: {
        default: () => [
          listItem({ title: 'A', value: 'a' }),
          listItem({ title: 'B', value: 'b', density: 'compact', lines: 'one', nav: false })
        ]
      }
    })
    const items = wrapper.findAll('.vt-list-item')
    expect(items[0].attributes('data-density')).toBe('comfortable')
    expect(items[0].attributes('data-lines')).toBe('two')
    expect(items[0].attributes('data-nav')).toBe('')
    expect(items[1].attributes('data-density')).toBe('compact')
    expect(items[1].attributes('data-lines')).toBe('one')
    expect(items[1].attributes('data-nav')).toBeUndefined()
  })

  it('href 渲染 <a>，列表内仍用 tabindex=-2 交给方向键导航；active 可强制高亮', () => {
    const wrapper = mount(VtList, {
      slots: {
        default: () => [
          listItem({ title: '收件箱', href: '/inbox' }),
          listItem({ title: '归档', value: 'archive', active: true })
        ]
      }
    })
    const items = wrapper.findAll('.vt-list-item')
    expect(items[0].element.tagName).toBe('A')
    expect(items[0].attributes('href')).toBe('/inbox')
    expect(items[0].attributes('tabindex')).toBe('-2')
    expect(items[0].attributes('data-link')).toBe('')
    expect(items[1].attributes('data-active')).toBe('')
  })
})

describe('VtListItem 键盘与无障碍语义', () => {
  it('有 value 项 tabindex=-2；Enter / Space 选择；disabled 项 aria-disabled 且不可聚焦', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtList, {
      props: { 'onUpdate:selected': onUpdate },
      slots: {
        default: () => [
          listItem({ title: 'A', value: 'a' }),
          listItem({ title: 'C', value: 'c', disabled: true })
        ]
      }
    })
    const items = wrapper.findAll('.vt-list-item')
    expect(items[0].attributes('tabindex')).toBe('-2')
    expect(items[0].attributes('role')).toBe('listitem')
    expect(items[0].attributes('data-link')).toBe('')

    await items[0].trigger('keydown', { key: 'Enter' })
    expect(onUpdate).toHaveBeenLastCalledWith(['a'])
    expect(items[0].attributes('data-active')).toBe('')
    await items[0].trigger('keydown', { key: ' ' })
    expect(onUpdate).toHaveBeenLastCalledWith([])

    expect(items[1].attributes('aria-disabled')).toBe('true')
    expect(items[1].attributes('data-disabled')).toBe('')
    expect(items[1].attributes('tabindex')).toBeUndefined()
  })

  it('方向键在列表项之间移动焦点，跳过 disabled 项', async () => {
    const wrapper = mount(VtList, {
      attrs: { 'aria-label': '列表' },
      slots: {
        default: () => [
          listItem({ title: 'A', value: 'a' }),
          listItem({ title: 'B', value: 'b', disabled: true }),
          listItem({ title: 'C', value: 'c' })
        ]
      },
      attachTo: document.body
    })
    const root = wrapper.find('.vt-list')
    const items = wrapper.findAll('.vt-list-item')
    ;(items[0].element as HTMLElement).focus()
    await root.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(items[2].element)
    await root.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(items[0].element)
    wrapper.unmount()
  })

  it('通过 ref.focus(location) 从外部移动焦点（对齐 Vuetify VList.focus）', async () => {
    const wrapper = mount(VtList, {
      slots: {
        default: () => [listItem({ title: 'A', value: 'a' }), listItem({ title: 'B', value: 'b' })]
      },
      attachTo: document.body
    })
    const items = wrapper.findAll('.vt-list-item')
    ;(items[0].element as HTMLElement).focus()
    ;(wrapper.vm as unknown as { focus: (location: string) => void }).focus('next')
    await nextTick()
    expect(document.activeElement).toBe(items[1].element)
    ;(wrapper.vm as unknown as { focus: (location: string) => void }).focus('prev')
    await nextTick()
    expect(document.activeElement).toBe(items[0].element)
    wrapper.unmount()
  })
})

describe('VtListGroup（默认皮肤）', () => {
  it('默认 activator 渲染 header：title 与展开图标；点击展开 items 并关联 aria-*', async () => {
    const wrapper = mount(
      VtList,
      {
        slots: {
          default: () => group('users', '用户', [listItem({ title: '全部用户', value: 'all' })])
        }
      },
      { attachTo: document.body }
    )
    const groupRoot = wrapper.find('.vt-list-group')
    expect(groupRoot.exists()).toBe(true)
    const header = wrapper.findAll('.vt-list-item')[0]
    expect(header.text()).toContain('用户')
    expect(header.attributes('aria-expanded')).toBe('false')
    expect(header.find('.vt-list-item__append .vt-icon').exists()).toBe(true)

    const items = wrapper.find('.vt-list-group__items')
    expect(items.attributes('id')).toBeTruthy()
    expect(header.attributes('aria-controls')).toBe(items.attributes('id'))
    expect((items.element as HTMLElement).style.display).toBe('none')

    await header.trigger('click')
    expect(header.attributes('aria-expanded')).toBe('true')
    expect((items.element as HTMLElement).style.display).toBe('')
    expect(header.attributes('data-active')).toBe('')
    expect(wrapper.findAll('.vt-list-item')).toHaveLength(2)

    await header.trigger('click')
    expect(header.attributes('aria-expanded')).toBe('false')
    expect((items.element as HTMLElement).style.display).toBe('none')
    expect(header.attributes('data-active')).toBeUndefined()
    wrapper.unmount()
  })

  it('v-model:opened 受控：点击 emit 分组 value 数组', async () => {
    const onUpdate = vi.fn()
    const opened = ref<unknown[]>([])
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              VtList,
              {
                opened: opened.value,
                'onUpdate:opened': (value: unknown[]) => {
                  onUpdate(value)
                  opened.value = value
                }
              },
              {
                default: () =>
                  group('users', '用户', [listItem({ title: '全部用户', value: 'all' })])
              }
            )
        }
      })
    )
    const header = wrapper.findAll('.vt-list-item')[0]
    await header.trigger('click')
    await nextTick()
    expect(onUpdate).toHaveBeenCalledWith(['users'])
    const items = wrapper.find('.vt-list-group__items')
    expect((items.element as HTMLElement).style.display).toBe('')
  })

  it('自定义 activator 拿到 props / isOpen；subgroup 的展开图标放在 prepend', async () => {
    const wrapper = mount(VtList, {
      slots: {
        default: () =>
          h(
            VtListGroup,
            { value: 'admin', title: '管理员', subgroup: true },
            {
              activator: ({ props, isOpen }: { props: Record<string, unknown>; isOpen: boolean }) =>
                h(VtListItem, {
                  ...props,
                  title: isOpen ? '管理员（展开）' : '管理员',
                  class: 'custom-activator'
                }),
              default: () => listItem({ title: '审计日志', value: 'audit' })
            }
          )
      }
    })
    const header = wrapper.find('.custom-activator')
    expect(header.attributes('aria-expanded')).toBe('false')
    expect(header.find('.vt-list-item__prepend .vt-icon').exists()).toBe(true)
    expect(header.find('.vt-list-item__append').exists()).toBe(false)
    await header.trigger('click')
    expect(header.attributes('aria-expanded')).toBe('true')
    expect(header.text()).toContain('管理员（展开）')
  })

  it('嵌套分组：展开子分组时父分组一并展开', async () => {
    const wrapper = mount(VtList, {
      slots: {
        default: () =>
          h(
            VtListGroup,
            { value: 'users', title: '用户' },
            {
              default: () => [
                h(
                  VtListGroup,
                  { value: 'admin', title: '管理员' },
                  {
                    default: () => listItem({ title: '审计日志', value: 'audit' })
                  }
                )
              ]
            }
          )
      }
    })
    const headers = wrapper.findAll('.vt-list-item')
    await headers[1].trigger('click')
    const groups = wrapper.findAll('.vt-list-group')
    expect(groups[0].attributes('data-open')).toBe('')
    expect(groups[1].attributes('data-open')).toBe('')
  })
})

describe('VtList 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('基础列表（含分组）通过 axe 无障碍检查', async () => {
    const wrapper = mount(
      VtList,
      {
        attrs: { 'aria-label': '导航' },
        slots: {
          default: () => [
            h(VtListSubheader, { title: '账户' }),
            listItem({ title: '收件箱', value: 'inbox', prependIcon: 'tabler-inbox' }),
            group('users', '用户', [listItem({ title: '全部用户', value: 'all' })])
          ]
        }
      },
      { attachTo: document.body }
    )
    expect(await axe(wrapper.find('.vt-list').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 输出列表 / 列表项 / 分组结构，客户端 hydrate 无 mismatch 警告', async () => {
    const App = {
      render: () =>
        h(
          VtList,
          { density: 'compact', lines: 'two' },
          {
            default: () => [
              h(VtListSubheader, { title: '账户' }),
              listItem({ title: '收件箱', subtitle: '12 封未读', value: 'inbox' }),
              group('users', '用户', [listItem({ title: '全部用户', value: 'all' })])
            ]
          }
        )
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-list')
    expect(html).toContain('role="list"')
    expect(html).toContain('vt-list-item')
    expect(html).toContain('role="listitem"')
    expect(html).toContain('vt-list-subheader')
    expect(html).toContain('vt-list-group__items')
    expect(html).toContain('aria-expanded="false"')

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

describe('list.css：Vuetify VList / 默认主题覆盖的样式钩子', () => {
  it('列表基础：无列表符号、字体继承、surface 内文字色与纵向布局', () => {
    expect(listCss).toMatch(/\.vt-list\s*\{[^}]*padding:\s*0;/)
    expect(listCss).toMatch(/\.vt-list\s*\{[^}]*margin:\s*0;/)
    expect(listCss).toMatch(/\.vt-list\s*\{[^}]*list-style:\s*none;/)
    expect(listCss).toMatch(/\.vt-list\s*\{[^}]*font-family:\s*var\(--vt-font-family\);/)
    expect(listCss).toMatch(
      /\.vt-list\s*\{[^}]*color:\s*color-mix\(in srgb, var\(--vt-color-on-surface\) 90%, transparent\);/
    )
  })

  it('列表项：8px 20px 内边距、三栏 grid 布局、相对定位与 默认主题22px 图标', () => {
    expect(listCss).toMatch(
      /\.vt-list-item\s*\{[^}]*display:\s*grid;[^}]*grid-template-areas:\s*'prepend content append';[^}]*grid-template-columns:\s*max-content 1fr auto;[^}]*padding:\s*8px 20px;/
    )
    expect(listCss).toMatch(/\.vt-list-item\s*\{[^}]*position:\s*relative;/)
    expect(listCss).toMatch(/--vt-list-item-icon-size:\s*22px;/)
    expect(listCss).toMatch(/\.vt-list-item__prepend\s*\{[^}]*grid-area:\s*prepend;/)
    expect(listCss).toMatch(/\.vt-list-item__append\s*\{[^}]*grid-area:\s*append;/)
  })

  it('spacer 宽度由前一个兄弟决定：图标 12/10、头像 12、action 16，其余为 0', () => {
    expect(listCss).toMatch(/\.vt-list-item__spacer\s*\{[^}]*width:\s*0;/)
    expect(listCss).toMatch(
      /\.vt-list-item__prepend > \.vt-icon ~ \.vt-list-item__spacer,\s*\.vt-list-item__prepend > \.vt-avatar ~ \.vt-list-item__spacer\s*\{[^}]*width:\s*12px;/
    )
    expect(listCss).toMatch(
      /\.vt-list-item__append > \.vt-icon ~ \.vt-list-item__spacer\s*\{[^}]*width:\s*10px;/
    )
    expect(listCss).toMatch(
      /\.vt-list-item__append > \.vt-avatar ~ \.vt-list-item__spacer\s*\{[^}]*width:\s*12px;/
    )
    expect(listCss).toMatch(
      /\.vt-list-item__prepend > \.vt-list-item-action ~ \.vt-list-item__spacer,\s*\.vt-list-item__append > \.vt-list-item-action ~ \.vt-list-item__spacer\s*\{[^}]*width:\s*16px;/
    )
  })

  it('content / title / subtitle 排版对齐 默认主题：0.9375rem 标题、0.8125rem 副标题 70% opacity', () => {
    expect(listCss).toMatch(/\.vt-list-item__content\s*\{[^}]*grid-area:\s*content;/)
    expect(listCss).toMatch(
      /\.vt-list-item__title,\s*\.vt-list-item-title\s*\{[^}]*font-size:\s*var\(--vt-font-size-md\);[^}]*line-height:\s*1\.375rem;[^}]*letter-spacing:\s*0\.009375em;/
    )
    expect(listCss).toMatch(
      /\.vt-list-item__subtitle,\s*\.vt-list-item-subtitle\s*\{[^}]*font-size:\s*var\(--vt-font-size-sm\);[^}]*line-height:\s*1\.25rem;/
    )
    // 管理后台模板 $list-item-subtitle-opacity: 1 + 70% on-surface 由颜色承担
    expect(listCss).toMatch(
      /\.vt-list-item__subtitle,\s*\.vt-list-item-subtitle\s*\{[^}]*color:\s*color-mix\([^;]*var\(--vt-color-on-surface\) 70%[^;]*\);/
    )
  })

  it('lines：48 / 64 / 88 最小高度，density 覆盖为 42/58/82 与 38/54/78', () => {
    expect(listCss).toMatch(/--vt-list-item-min-height:\s*48px;/)
    expect(listCss).toMatch(
      /\.vt-list\[data-lines='two'\]\s*\{[^}]*--vt-list-item-min-height:\s*64px;/
    )
    expect(listCss).toMatch(
      /\.vt-list\[data-lines='three'\]\s*\{[^}]*--vt-list-item-min-height:\s*88px;/
    )
    expect(listCss).toMatch(
      /\.vt-list\[data-density='comfortable'\]\s*\{[^}]*--vt-list-item-min-height:\s*42px;/
    )
    expect(listCss).toMatch(
      /\.vt-list\[data-density='compact'\]\s*\{[^}]*--vt-list-item-min-height:\s*38px;/
    )
  })

  it('激活叠层：hover 6%、active 16%，group header 不显示激活叠层', () => {
    expect(listCss).toMatch(
      /\.vt-list-item__overlay\s*\{[^}]*background-color:\s*currentColor;[^}]*opacity:\s*0;[^}]*pointer-events:\s*none;/
    )
    expect(listCss).toMatch(
      /\.vt-list-item:hover > \.vt-list-item__overlay\s*\{[^}]*opacity:\s*0\.06;/
    )
    expect(listCss).toMatch(
      /\.vt-list-item\[data-active\] > \.vt-list-item__overlay\s*\{[^}]*opacity:\s*0\.16;/
    )
    expect(listCss).toMatch(
      /\.vt-list-item\[data-group-header\]\[data-active\] > \.vt-list-item__overlay\s*\{[^}]*opacity:\s*0;/
    )
  })

  it('nav：列表左右 8px、列表项圆角 4px 与 4px 间距，标题 0.8125rem / 500', () => {
    expect(listCss).toMatch(/\.vt-list\[data-nav\]\s*\{[^}]*padding-inline:\s*8px;/)
    expect(listCss).toMatch(
      /\.vt-list\[data-nav\] > \.vt-list-item\s*\{[^}]*border-radius:\s*var\(--vt-radius-sm\);[^}]*margin-bottom:\s*4px;/
    )
    expect(listCss).toMatch(
      /\.vt-list\[data-nav\] > \.vt-list-item \.vt-list-item__title\s*\{[^}]*font-size:\s*var\(--vt-font-size-sm\);[^}]*font-weight:\s*500;/
    )
  })

  it('分组：items 缩进 16px、有 prepend 时再让 40px；fluid 不缩进', () => {
    expect(listCss).toMatch(/--vt-list-indent-size:\s*16px;/)
    expect(listCss).toMatch(
      /\.vt-list-group__items > \.vt-list-item\s*\{[^}]*padding-inline-start:\s*calc\(20px \+ var\(--vt-list-indent-size\)\);/
    )
    expect(listCss).toMatch(
      /\.vt-list\[data-has-prepend\] \.vt-list-group__items > \.vt-list-item\s*\{[^}]*padding-inline-start:\s*calc\(60px \+ var\(--vt-list-indent-size\)\);/
    )
    expect(listCss).toMatch(
      /\.vt-list-group\[data-fluid\] > \.vt-list-group__items > \.vt-list-item\s*\{[^}]*padding-inline-start:\s*20px;/
    )
  })

  it('子标题：13px / 1.25rem / 40px 高、inset 56px、sticky 置顶；density 覆盖 34 / 30', () => {
    expect(listCss).toMatch(
      /\.vt-list-subheader\s*\{[^}]*min-height:\s*40px;[^}]*padding-inline:\s*20px;[^}]*font-size:\s*var\(--vt-font-size-sm\);[^}]*line-height:\s*1\.25rem;/
    )
    expect(listCss).toMatch(
      /\.vt-list-subheader\[data-inset\]\s*\{[^}]*padding-inline-start:\s*56px;/
    )
    expect(listCss).toMatch(/\.vt-list-subheader\[data-sticky\]\s*\{[^}]*position:\s*sticky;/)
    expect(listCss).toMatch(
      /\.vt-list\[data-density='comfortable'\] \.vt-list-subheader\s*\{[^}]*min-height:\s*34px;/
    )
    expect(listCss).toMatch(
      /\.vt-list\[data-density='compact'\] \.vt-list-subheader\s*\{[^}]*min-height:\s*30px;/
    )
  })

  it('禁用态 40% 不透明度、键盘焦点环用 --vt-color-focus-ring、尊重 reduced-motion', () => {
    expect(listCss).toMatch(
      /\.vt-list-item\[data-disabled\]\s*\{[^}]*opacity:\s*var\(--vt-disabled-opacity\);/
    )
    expect(listCss).toMatch(
      /\.vt-list-item:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--vt-color-focus-ring\);/
    )
    expect(listCss).toMatch(/@media \(prefers-reduced-motion: reduce\)[^@]*transition:\s*none;/)
  })

  it('不写具体色值，引用的 --vt-* 令牌都在 tokens.css 中定义，并已并入 styles/index.css', () => {
    expect(listCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(listCss).not.toMatch(/\brgba?\(\s*\d/)
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...listCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-list-')) continue // 组件局部变量（本文件定义）
      expect(defined.has(name), name).toBe(true)
    }
    expect(indexCss).toMatch(/@import '\.\/list\.css';/)
  })
})
