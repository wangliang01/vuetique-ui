import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { ListGroup, ListGroupActivator, ListItemRoot, ListRoot, useListContext } from '../src'

function item(
  value: unknown,
  content: string = String(value),
  props: Record<string, unknown> = {}
) {
  return h(ListItemRoot, { value, ...props }, { default: () => content })
}

function groupSlots(
  children: ReturnType<typeof h>[],
  options: { title?: string; value: unknown } = { value: 'group' }
) {
  return {
    activator: (slotProps: { props: Record<string, unknown> }) =>
      h(ListGroupActivator, null, {
        default: () =>
          h(
            ListItemRoot,
            { ...slotProps.props, title: options.title },
            {
              default: () => options.title ?? 'Group'
            }
          )
      }),
    default: () => children
  }
}

describe('ListRoot（无头列表）', () => {
  it('默认输出 data-vt-part="list"、role="list"、tabindex=0 与默认 density / lines', () => {
    const wrapper = mount(ListRoot, { slots: { default: () => item('a') } })
    const root = wrapper.find('[data-vt-part="list"]')
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('role')).toBe('list')
    expect(root.attributes('tabindex')).toBe('0')
    expect(root.attributes('data-density')).toBe('default')
    expect(root.attributes('data-lines')).toBe('one')
    expect(root.attributes('data-nav')).toBeUndefined()
    expect(root.attributes('data-disabled')).toBeUndefined()
    expect(root.attributes('data-has-prepend')).toBeUndefined()
  })

  it('density / lines / nav / color 输出到 data-*，false 的 lines 不输出属性', () => {
    const wrapper = mount(ListRoot, {
      props: { density: 'compact', lines: 'three', nav: true, color: 'primary' },
      slots: { default: () => item('a') }
    })
    const root = wrapper.find('[data-vt-part="list"]')
    expect(root.attributes('data-density')).toBe('compact')
    expect(root.attributes('data-lines')).toBe('three')
    expect(root.attributes('data-nav')).toBe('')
    expect(root.attributes('data-color')).toBe('primary')

    const linesFalse = mount(ListRoot, { props: { lines: false } })
    expect(linesFalse.find('[data-vt-part="list"]').attributes('data-lines')).toBeUndefined()
  })

  it('disabled：tabindex=-1、aria-disabled 与 data-disabled；tag / role / attrs 可覆盖', () => {
    const wrapper = mount(ListRoot, {
      props: { disabled: true, as: 'nav', role: 'navigation' },
      attrs: { class: 'menu', 'aria-label': '主导航' }
    })
    const root = wrapper.find('[data-vt-part="list"]')
    expect(root.element.tagName).toBe('NAV')
    expect(root.attributes('role')).toBe('navigation')
    expect(root.attributes('tabindex')).toBe('-1')
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.attributes('data-disabled')).toBe('')
    expect(root.classes()).toContain('menu')
    expect(root.attributes('aria-label')).toBe('主导航')
  })

  it('列表项继承 density / lines / nav；项级 props 可覆盖', () => {
    const wrapper = mount(ListRoot, {
      props: { density: 'comfortable', lines: 'two', nav: true },
      slots: {
        default: () => [item('a'), item('b', 'B', { density: 'compact', lines: 'one', nav: false })]
      }
    })
    const items = wrapper.findAll('[data-vt-part="list-item"]')
    expect(items[0].attributes('data-density')).toBe('comfortable')
    expect(items[0].attributes('data-lines')).toBe('two')
    expect(items[0].attributes('data-nav')).toBe('')
    expect(items[1].attributes('data-density')).toBe('compact')
    expect(items[1].attributes('data-lines')).toBe('one')
    expect(items[1].attributes('data-nav')).toBeUndefined()
  })
})

describe('ListRoot 选择与激活（selected / active）', () => {
  it('点击有 value 的项切换选中：单选、再次点击取消', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(ListRoot, {
      props: { 'onUpdate:selected': onUpdate },
      slots: { default: () => [item('a'), item('b')] }
    })
    const items = wrapper.findAll('[data-vt-part="list-item"]')

    await items[0].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['a'])
    expect(items[0].attributes('data-active')).toBe('')
    expect(items[0].attributes('data-selected')).toBe('')
    expect(items[0].attributes('aria-current')).toBe('true')
    expect(items[1].attributes('data-active')).toBeUndefined()

    await items[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['b'])
    expect(items[0].attributes('data-active')).toBeUndefined()

    await items[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith([])
    expect(items[1].attributes('data-active')).toBeUndefined()
  })

  it('mandatory：唯一选中项再次点击不会取消', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(ListRoot, {
      props: { defaultSelected: ['a'], mandatory: true, 'onUpdate:selected': onUpdate },
      slots: { default: () => [item('a'), item('b')] }
    })
    const items = wrapper.findAll('[data-vt-part="list-item"]')
    expect(items[0].attributes('data-active')).toBe('')

    await items[0].trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
    expect(items[0].attributes('data-active')).toBe('')
  })

  it('受控 selected：以 prop 为准，点击只 emit update:selected', async () => {
    const onUpdate = vi.fn()
    const selected = ref<unknown[]>(['a'])
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              ListRoot,
              {
                selected: selected.value,
                'onUpdate:selected': (value: unknown[]) => {
                  onUpdate(value)
                  selected.value = value
                }
              },
              { default: () => [item('a'), item('b')] }
            )
        }
      })
    )
    const items = wrapper.findAll('[data-vt-part="list-item"]')
    expect(items[0].attributes('data-active')).toBe('')

    await items[1].trigger('click')
    await nextTick()
    expect(onUpdate).toHaveBeenCalledWith(['b'])
    expect(items[0].attributes('data-active')).toBeUndefined()
    expect(items[1].attributes('data-active')).toBe('')
  })

  it('active prop：true 强制激活，false 抑制 selected 激活', () => {
    const wrapper = mount(ListRoot, {
      props: { defaultSelected: ['a'] },
      slots: {
        default: () => [item('a', 'A', { active: false }), item('b', 'B', { active: true })]
      }
    })
    const items = wrapper.findAll('[data-vt-part="list-item"]')
    expect(items[0].attributes('data-active')).toBeUndefined()
    expect(items[1].attributes('data-active')).toBe('')
  })

  it('插槽暴露 isActive / isSelected / select', async () => {
    const wrapper = mount(ListRoot, {
      props: { defaultSelected: ['a'] },
      slots: {
        default: () =>
          h(
            ListItemRoot,
            { value: 'a' },
            {
              default: (slot: {
                isActive: boolean
                isSelected: boolean
                select: (v: boolean) => void
              }) =>
                h('button', { class: 'toggle', onClick: () => slot.select(false) }, [
                  slot.isActive ? 'active' : 'idle',
                  slot.isSelected ? '/selected' : ''
                ])
            }
          )
      }
    })
    expect(wrapper.find('.toggle').text()).toBe('active/selected')
    await wrapper.find('.toggle').trigger('click')
    expect(wrapper.find('.toggle').text()).toBe('idle')
  })

  it('禁用列表项不响应点击，也不进入选中', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(ListRoot, {
      props: { 'onUpdate:selected': onUpdate },
      slots: { default: () => item('a', 'A', { disabled: true }) }
    })
    const root = wrapper.find('[data-vt-part="list-item"]')
    expect(root.attributes('data-disabled')).toBe('')
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.attributes('tabindex')).toBeUndefined()

    await root.trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
  })
})

describe('ListItemRoot 可点击项与键盘', () => {
  it('有 value 的项可点击：list 内 tabindex=-2、data-link、Enter / Space 触发选中', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(ListRoot, {
      props: { 'onUpdate:selected': onUpdate },
      slots: { default: () => item('a', 'A') }
    })
    const root = wrapper.find('[data-vt-part="list-item"]')
    expect(root.attributes('data-link')).toBe('')
    expect(root.attributes('tabindex')).toBe('-2')
    expect(root.attributes('role')).toBe('listitem')

    await root.trigger('keydown', { key: 'Enter' })
    expect(onUpdate).toHaveBeenLastCalledWith(['a'])
    await root.trigger('keydown', { key: ' ' })
    expect(onUpdate).toHaveBeenLastCalledWith([])
  })

  it('无 value 且未声明 link 的项不可聚焦；link=true 可聚焦', () => {
    const wrapper = mount(ListRoot, {
      slots: { default: () => [h(ListItemRoot, null, { default: () => '纯展示' }), item('a')] }
    })
    const items = wrapper.findAll('[data-vt-part="list-item"]')
    expect(items[0].attributes('tabindex')).toBeUndefined()
    expect(items[0].attributes('data-link')).toBeUndefined()

    const linked = mount(ListRoot, {
      slots: { default: () => h(ListItemRoot, { link: true }, { default: () => '可点击' }) }
    })
    const linkedItem = linked.find('[data-vt-part="list-item"]')
    expect(linkedItem.attributes('tabindex')).toBe('-2')
    expect(linkedItem.attributes('data-link')).toBe('')
  })

  it('独立使用（不在 ListRoot 内）时 tabindex=0；link=false 关闭可点击', () => {
    const standalone = mount(ListItemRoot, { props: { value: 'a' }, slots: { default: () => 'A' } })
    const root = standalone.find('[data-vt-part="list-item"]')
    expect(root.attributes('tabindex')).toBe('0')

    const notLink = mount(ListItemRoot, {
      props: { value: 'a', link: false },
      slots: { default: () => 'A' }
    })
    expect(notLink.find('[data-vt-part="list-item"]').attributes('tabindex')).toBeUndefined()
  })

  it('链接标签（as="a"）用原生 Enter，不接管 Space 键', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(ListRoot, {
      props: { 'onUpdate:selected': onUpdate },
      slots: {
        default: () =>
          h(
            ListItemRoot,
            { value: 'a', as: 'a', href: '/a' },
            {
              default: () => 'A'
            }
          )
      }
    })
    const root = wrapper.find('[data-vt-part="list-item"]')
    expect(root.element.tagName).toBe('A')
    expect(root.attributes('href')).toBe('/a')
    expect(root.attributes('data-link')).toBe('')
    // list 内链接同样交给方向键导航（tabindex=-2 与 Vuetify 一致）
    expect(root.attributes('tabindex')).toBe('-2')

    await root.trigger('keydown', { key: ' ' })
    expect(onUpdate).not.toHaveBeenCalled()
  })
})

describe('ListRoot 键盘导航', () => {
  async function mountNavigable(extra?: ReturnType<typeof h>[]) {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              ListRoot,
              { 'aria-label': '列表' },
              {
                default: () => [
                  item('a', 'A'),
                  ...(extra ?? [item('b', 'B')]),
                  h(ListItemRoot, { value: 'c', disabled: true }, { default: () => 'C' }),
                  item('d', 'D')
                ]
              }
            )
        }
      }),
      { attachTo: document.body }
    )
    return wrapper
  }

  it('ArrowDown / ArrowUp / Home / End 在列表项之间移动焦点', async () => {
    const wrapper = await mountNavigable()
    const root = wrapper.find('[data-vt-part="list"]')
    const items = wrapper.findAll('[data-vt-part="list-item"]')

    ;(items[0].element as HTMLElement).focus()
    expect(document.activeElement).toBe(items[0].element)

    await root.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(items[1].element)

    await root.trigger('keydown', { key: 'ArrowDown' })
    // disabled 项没有 tabindex，被跳过
    expect(document.activeElement).toBe(items[3].element)

    await root.trigger('keydown', { key: 'ArrowDown' })
    // 末尾回绕到第一项
    expect(document.activeElement).toBe(items[0].element)

    await root.trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(items[3].element)

    await root.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(items[0].element)

    await root.trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(items[3].element)

    wrapper.unmount()
  })

  it('焦点进入列表时自动聚焦第一个可聚焦项；输入框内的方向键不接管', async () => {
    const wrapper = await mountNavigable([h('input', { class: 'search', 'aria-label': '搜索' })])
    const root = wrapper.find('[data-vt-part="list"]')
    const items = wrapper.findAll('[data-vt-part="list-item"]')

    ;(root.element as HTMLElement).focus()
    await nextTick()
    expect(document.activeElement).toBe(items[0].element)

    await wrapper.find('input.search').trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(items[0].element)

    wrapper.unmount()
  })

  it('跳过 display: none 的项（分组收起时）', async () => {
    const wrapper = mount(ListRoot, {
      slots: {
        default: () => [
          item('a'),
          h('div', { class: 'collapsed', style: 'display: none' }, [item('hidden')]),
          item('c')
        ]
      },
      attachTo: document.body
    })
    const root = wrapper.find('[data-vt-part="list"]')
    const items = wrapper.findAll('[data-vt-part="list-item"]')
    ;(items[0].element as HTMLElement).focus()
    await root.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(items[2].element)
    wrapper.unmount()
  })
})

describe('ListGroup（无头分组）', () => {
  it('没有 activator 插槽时只渲染分组根元素，不渲染 header', () => {
    const wrapper = mount(ListRoot, {
      slots: {
        default: () => h(ListGroup, { value: 'users' }, { default: () => item('a') })
      }
    })
    const group = wrapper.find('[data-vt-part="list-group"]')
    expect(group.exists()).toBe(true)
    expect(group.attributes('data-open')).toBeUndefined()
    expect(wrapper.findAll('[data-vt-part="list-item"]')).toHaveLength(1)
  })

  it('点击 activator 切换展开：data-open 与 update:opened；aria-expanded / aria-controls 关联 items', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(ListRoot, {
      props: { 'onUpdate:opened': onUpdate },
      slots: {
        default: () =>
          h(
            ListGroup,
            { value: 'users', title: 'Users' },
            groupSlots([item('a')], { value: 'users', title: 'Users' })
          )
      }
    })
    const group = wrapper.find('[data-vt-part="list-group"]')
    const header = wrapper.findAll('[data-vt-part="list-item"]')[0]
    expect(group.attributes('data-open')).toBeUndefined()
    expect(header.attributes('aria-expanded')).toBe('false')
    const controls = header.attributes('aria-controls')
    expect(controls).toBeTruthy()

    await header.trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['users'])
    expect(group.attributes('data-open')).toBe('')
    expect(header.attributes('aria-expanded')).toBe('true')

    await header.trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith([])
    expect(group.attributes('data-open')).toBeUndefined()
    expect(header.attributes('aria-expanded')).toBe('false')

    // items 容器用同一个 id，由皮肤层渲染
    expect(header.attributes('aria-controls')).toBe(controls)
  })

  it('activator 插槽拿到 props（id / onClick / aria-*）与 isOpen', () => {
    let captured: { props: Record<string, unknown>; isOpen: boolean } | null = null
    const wrapper = mount(ListRoot, {
      props: { defaultOpened: ['users'] },
      slots: {
        default: () =>
          h(
            ListGroup,
            { value: 'users', title: 'Users' },
            {
              activator: (slotProps: { props: Record<string, unknown>; isOpen: boolean }) => {
                captured = slotProps
                return h(ListItemRoot, slotProps.props, { default: () => 'Users' })
              },
              default: () => item('a')
            }
          )
      }
    })
    expect(captured).not.toBeNull()
    expect(captured!.isOpen).toBe(true)
    expect(captured!.props.id).toBeTruthy()
    expect(captured!.props['aria-expanded']).toBe('true')
    expect(typeof captured!.props.onClick).toBe('function')

    // 打开状态下 header 处于 active（Vuetify 的 activator defaults）
    expect(wrapper.findAll('[data-vt-part="list-item"]')[0].attributes('data-active')).toBe('')
  })

  it('受控 opened：以 prop 为准；v-model 交互 emit 新数组', async () => {
    const onUpdate = vi.fn()
    const opened = ref<unknown[]>([])
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              ListRoot,
              {
                opened: opened.value,
                'onUpdate:opened': (value: unknown[]) => {
                  onUpdate(value)
                  opened.value = value
                }
              },
              {
                default: () =>
                  h(ListGroup, { value: 'users' }, groupSlots([item('a')], { value: 'users' }))
              }
            )
        }
      })
    )
    const header = wrapper.findAll('[data-vt-part="list-item"]')[0]
    await header.trigger('click')
    await nextTick()
    expect(onUpdate).toHaveBeenCalledWith(['users'])
    expect(wrapper.find('[data-vt-part="list-group"]').attributes('data-open')).toBe('')
  })

  it('嵌套分组：打开子分组时同时打开父分组', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(ListRoot, {
      props: { 'onUpdate:opened': onUpdate },
      slots: {
        default: () =>
          h(
            ListGroup,
            { value: 'users', title: 'Users' },
            {
              activator: (slotProps: { props: Record<string, unknown> }) =>
                h(ListGroupActivator, null, {
                  default: () =>
                    h(
                      ListItemRoot,
                      { ...slotProps.props, class: 'header-users' },
                      {
                        default: () => 'Users'
                      }
                    )
                }),
              default: () =>
                h(
                  ListGroup,
                  { value: 'admin', title: 'Admin' },
                  {
                    activator: (slotProps: { props: Record<string, unknown> }) =>
                      h(ListGroupActivator, null, {
                        default: () =>
                          h(
                            ListItemRoot,
                            { ...slotProps.props, class: 'header-admin' },
                            {
                              default: () => 'Admin'
                            }
                          )
                      }),
                    default: () => item('a')
                  }
                )
            }
          )
      }
    })

    await wrapper.find('.header-admin').trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['users', 'admin'])
    expect(wrapper.findAll('[data-vt-part="list-group"]')[0].attributes('data-open')).toBe('')
    expect(wrapper.findAll('[data-vt-part="list-group"]')[1].attributes('data-open')).toBe('')
  })

  it('分组 header 的 Enter / Space 也能展开；没有 ListRoot 时退化为本地展开状态', async () => {
    const standalone = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              ListGroup,
              { value: 'users', title: 'Users' },
              {
                activator: (slotProps: { props: Record<string, unknown> }) =>
                  h(ListGroupActivator, null, {
                    default: () => h(ListItemRoot, slotProps.props, { default: () => 'Users' })
                  }),
                default: () => item('a')
              }
            )
        }
      })
    )
    const group = standalone.find('[data-vt-part="list-group"]')
    const header = standalone.find('[data-vt-part="list-item"]')
    await header.trigger('keydown', { key: 'Enter' })
    expect(group.attributes('data-open')).toBe('')
    await header.trigger('keydown', { key: ' ' })
    expect(group.attributes('data-open')).toBeUndefined()
    standalone.unmount()
  })

  it('activator 的点击不会触发选择（isGroupActivator 隔离）', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(ListRoot, {
      props: { 'onUpdate:selected': onUpdate },
      slots: {
        default: () => h(ListGroup, { value: 'users' }, groupSlots([item('a')], { value: 'users' }))
      }
    })
    const header = wrapper.findAll('[data-vt-part="list-item"]')[0]
    await header.trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
    expect(header.attributes('data-selected')).toBeUndefined()
  })

  it('hasPrepend：任意项标记 prepend 后列表输出 data-has-prepend', async () => {
    const Marker = defineComponent({
      setup() {
        const list = useListContext()
        list?.markPrepend()
        return () => null
      }
    })
    const wrapper = mount(ListRoot, {
      slots: { default: () => [h(Marker), item('a')] }
    })
    await nextTick()
    expect(wrapper.find('[data-vt-part="list"]').attributes('data-has-prepend')).toBe('')
  })
})

describe('List 家族 SSR', () => {
  it('服务端输出稳定的 role / tabindex / data-* 与分组状态', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            ListRoot,
            { density: 'compact', lines: 'two', color: 'primary' },
            {
              default: () => [
                item('a', 'A'),
                h(
                  ListGroup,
                  { value: 'users', title: 'Users' },
                  {
                    activator: (slotProps: { props: Record<string, unknown> }) =>
                      h(ListGroupActivator, null, {
                        default: () => h(ListItemRoot, slotProps.props, { default: () => 'Users' })
                      }),
                    default: () => item('b')
                  }
                )
              ]
            }
          )
      })
    )
    expect(html).toContain('data-vt-part="list"')
    expect(html).toContain('role="list"')
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('data-density="compact"')
    expect(html).toContain('data-lines="two"')
    expect(html).toContain('data-vt-part="list-item"')
    expect(html).toContain('role="listitem"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('data-vt-part="list-group"')
  })
})
