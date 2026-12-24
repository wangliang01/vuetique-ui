import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtBreadcrumbs, VtNavigationDrawer, VtOverlay } from '../src'

const axeRules = { rules: { region: { enabled: false } } }
const wrappers: VueWrapper[] = []

async function flush(): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>()
  setTimeout(resolve, 0)
  await promise
}

function track<T extends VueWrapper>(wrapper: T): T {
  wrappers.push(wrapper)
  return wrapper
}

function mountDrawer(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {}
): VueWrapper {
  return track(
    mount(VtNavigationDrawer, {
      props,
      slots: {
        default: () => h('button', { class: 'drawer-item', type: 'button' }, '菜单项'),
        ...slots
      },
      attachTo: document.body
    })
  )
}

function queryDrawer(): HTMLElement | null {
  return document.body.querySelector<HTMLElement>('[data-vt-part="navigation-drawer"]')
}

function queryOverlay(): HTMLElement | null {
  return document.body.querySelector<HTMLElement>('[data-vt-part="overlay"]')
}

function queryScrim(): HTMLElement | null {
  return document.body.querySelector<HTMLElement>('[data-vt-part="overlay-scrim"]')
}

function mountBreadcrumbs(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {}
): VueWrapper {
  return track(mount(VtBreadcrumbs, { props, slots, attachTo: document.body }))
}

describe('VtNavigationDrawer 渲染与默认属性', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''
  })

  it('默认（非 temporary）展开渲染 nav 与默认属性：location=start、width=256px、elevation=0', () => {
    const wrapper = mountDrawer()
    const nav = wrapper.find('[data-vt-part="navigation-drawer"]')
    expect(nav.exists()).toBe(true)
    expect(nav.element.tagName).toBe('NAV')
    expect(nav.attributes('data-state')).toBe('open')
    expect(nav.attributes('data-location')).toBe('start')
    expect(nav.attributes('data-temporary')).toBeUndefined()
    expect(nav.attributes('data-elevation')).toBe('0')
    expect((nav.element as HTMLElement).style.width).toBe('256px')
    expect(nav.text()).toContain('菜单项')

    const content = nav.find('[data-vt-part="navigation-drawer-content"]')
    expect(content.exists()).toBe(true)
    expect(content.text()).toContain('菜单项')
    expect(queryOverlay()).toBeNull()
  })

  it('permanent 始终展开，忽略 modelValue=false，并打上 data-permanent', () => {
    const wrapper = mountDrawer({ permanent: true, modelValue: false })
    const nav = wrapper.find('[data-vt-part="navigation-drawer"]')
    expect(nav.attributes('data-state')).toBe('open')
    expect(nav.attributes('data-permanent')).toBe('')
    expect((nav.element as HTMLElement).style.display).not.toBe('none')
  })

  it('非 temporary 受控 v-model：关闭时保留 DOM（v-show），状态变为 closed', async () => {
    const open = ref(true)
    const wrapper = track(
      mount(
        defineComponent({
          setup() {
            return () =>
              h(
                VtNavigationDrawer,
                {
                  modelValue: open.value,
                  'onUpdate:modelValue': (v: boolean) => (open.value = v)
                },
                () => h('button', { type: 'button' }, '内容')
              )
          }
        }),
        { attachTo: document.body }
      )
    )
    const nav = wrapper.find('[data-vt-part="navigation-drawer"]')
    expect(nav.attributes('data-state')).toBe('open')

    open.value = false
    await nextTick()
    expect(nav.attributes('data-state')).toBe('closed')
    expect((nav.element as HTMLElement).style.display).toBe('none')

    open.value = true
    await nextTick()
    expect(nav.attributes('data-state')).toBe('open')
    expect((nav.element as HTMLElement).style.display).not.toBe('none')
  })

  it('temporary 默认收起，不渲染抽屉与遮罩', async () => {
    const wrapper = mountDrawer({ temporary: true })
    await nextTick()
    expect(wrapper.find('[data-vt-part="navigation-drawer"]').exists()).toBe(false)
    expect(queryDrawer()).toBeNull()
    expect(queryOverlay()).toBeNull()
  })

  it('temporary 受控 v-model 打开后渲染 VtOverlay 遮罩与抽屉，默认 elevation=8', async () => {
    const open = ref(false)
    const wrapper = track(
      mount(
        defineComponent({
          setup() {
            return () =>
              h(
                VtNavigationDrawer,
                {
                  temporary: true,
                  modelValue: open.value,
                  'onUpdate:modelValue': (v: boolean) => (open.value = v)
                },
                () => h('button', { class: 'inside', type: 'button' }, '菜单项')
              )
          }
        }),
        { attachTo: document.body }
      )
    )
    await nextTick()
    expect(queryDrawer()).toBeNull()

    open.value = true
    await nextTick()
    await flush()

    const overlay = queryOverlay()
    expect(overlay).not.toBeNull()
    expect(overlay!.getAttribute('role')).toBe('presentation')
    expect(queryScrim()).not.toBeNull()

    const drawer = queryDrawer()!
    expect(drawer.getAttribute('data-location')).toBe('start')
    expect(drawer.hasAttribute('data-temporary')).toBe(true)
    expect(drawer.getAttribute('data-elevation')).toBe('8')
    expect(drawer.style.width).toBe('256px')
    expect(
      drawer.querySelector('[data-vt-part="navigation-drawer-content"]')?.textContent
    ).toContain('菜单项')
    expect(wrapper.find('[data-vt-part="navigation-drawer"]').exists()).toBe(false)
  })

  it('temporary 非受控（defaultOpen）：点击遮罩关闭并 emit update:modelValue(false)', async () => {
    const wrapper = mountDrawer({ temporary: true, defaultOpen: true })
    await nextTick()
    await flush()
    expect(queryDrawer()).not.toBeNull()

    queryScrim()!.click()
    await nextTick()
    await flush()

    expect(queryDrawer()).toBeNull()
    expect(queryOverlay()).toBeNull()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('temporary 点击抽屉内容不会关闭', async () => {
    mountDrawer({ temporary: true, defaultOpen: true })
    await nextTick()
    await flush()
    const inside = document.body.querySelector<HTMLButtonElement>('.drawer-item')!
    inside.click()
    await nextTick()
    expect(queryDrawer()).not.toBeNull()
  })

  it('temporary Escape 关闭，emit update:modelValue(false)，焦点归还给打开前的元素', async () => {
    const trigger = document.createElement('button')
    trigger.type = 'button'
    trigger.textContent = 'trigger'
    document.body.appendChild(trigger)
    trigger.focus()

    const open = ref(true)
    const wrapper = track(
      mount(
        defineComponent({
          setup() {
            return () =>
              h(
                VtNavigationDrawer,
                {
                  temporary: true,
                  modelValue: open.value,
                  'onUpdate:modelValue': (v: boolean) => (open.value = v)
                },
                () => h('button', { class: 'first', type: 'button' }, '一')
              )
          }
        }),
        { attachTo: document.body }
      )
    )
    await nextTick()
    await flush()
    expect(open.value).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    await flush()

    expect(open.value).toBe(false)
    expect(queryDrawer()).toBeNull()
    expect(document.activeElement).toBe(trigger)
    expect(wrapper.findComponent(VtNavigationDrawer).emitted('update:modelValue')?.at(-1)).toEqual([
      false
    ])
  })

  it('temporary 打开时焦点进入抽屉，焦点逃出时拉回（Tab 首尾循环）', async () => {
    mountDrawer(
      { temporary: true, defaultOpen: true },
      {
        default: () => [
          h('button', { class: 'first', type: 'button' }, '一'),
          h('button', { class: 'last', type: 'button' }, '二')
        ]
      }
    )
    await nextTick()
    await flush()
    const drawer = queryDrawer()!
    const [first, last] = drawer.querySelectorAll<HTMLButtonElement>('button')
    expect(document.activeElement).toBe(first)

    const outside = document.createElement('button')
    document.body.appendChild(outside)

    last.focus()
    outside.focus()
    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: last }))
    expect(document.activeElement).toBe(first)

    first.focus()
    outside.focus()
    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: first }))
    expect(document.activeElement).toBe(last)
  })

  it('temporary persistent：Escape 与遮罩点击都不关闭', async () => {
    const wrapper = mountDrawer({ temporary: true, defaultOpen: true, persistent: true })
    await nextTick()
    await flush()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    queryScrim()!.click()
    await nextTick()
    await flush()

    expect(queryDrawer()).not.toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('location：start / end 写内联宽度，left / right 归一化，top / bottom 不写内联宽度', () => {
    const end = mountDrawer({ location: 'end', width: 300 })
    expect(end.find('nav').attributes('data-location')).toBe('end')
    expect((end.find('nav').element as HTMLElement).style.width).toBe('300px')

    const right = mountDrawer({ location: 'right' })
    expect(right.find('nav').attributes('data-location')).toBe('end')

    const left = mountDrawer({ location: 'left' })
    expect(left.find('nav').attributes('data-location')).toBe('start')

    const bottom = mountDrawer({ location: 'bottom', width: 300 })
    expect(bottom.find('nav').attributes('data-location')).toBe('bottom')
    expect((bottom.find('nav').element as HTMLElement).style.width).toBe('')

    const top = mountDrawer({ location: 'top' })
    expect(top.find('nav').attributes('data-location')).toBe('top')
  })

  it('border：true / none / 0 / false 与 floating / order / absolute / elevation 状态钩子', () => {
    const bordered = mountDrawer({ border: true })
    expect(bordered.find('nav').attributes('data-border')).toBe('all')

    const none = mountDrawer({ border: 'none' })
    expect(none.find('nav').attributes('data-border')).toBe('none')

    const zero = mountDrawer({ border: 0 })
    expect(zero.find('nav').attributes('data-border')).toBe('0')

    const plain = mountDrawer({ border: false })
    expect(plain.find('nav').attributes('data-border')).toBeUndefined()

    const decorated = mountDrawer({
      floating: true,
      order: 2,
      absolute: true,
      elevation: 4,
      touchless: true
    })
    const nav = decorated.find('nav')
    expect(nav.attributes('data-floating')).toBe('')
    expect(nav.attributes('data-absolute')).toBe('')
    expect(nav.attributes('data-elevation')).toBe('4')
    expect((nav.element as HTMLElement).style.order).toBe('2')
    expect(
      (nav.element as HTMLElement).style.getPropertyValue('--vt-navigation-drawer-elevation')
    ).toBe('var(--vt-elevation-4)')
  })

  it('scrim=false 时 temporary 抽屉不渲染遮罩', async () => {
    mountDrawer({ temporary: true, defaultOpen: true, scrim: false })
    await nextTick()
    await flush()
    expect(queryDrawer()).not.toBeNull()
    expect(queryScrim()).toBeNull()
  })

  it('SSR：permanent 输出导航结构与内联宽度；temporary 打开输出遮罩与抽屉', async () => {
    const permanentHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(VtNavigationDrawer, { permanent: true, 'aria-label': '主导航' }, () => '菜单')
      })
    )
    expect(permanentHtml).toContain('data-vt-part="navigation-drawer"')
    expect(permanentHtml).toContain('data-location="start"')
    expect(permanentHtml).toContain('width:256px')
    expect(permanentHtml).toContain('aria-label="主导航"')

    const temporaryHtml = await renderToString(
      createSSRApp({
        render: () =>
          h(VtNavigationDrawer, { temporary: true, defaultOpen: true }, () => '临时菜单')
      })
    )
    expect(temporaryHtml).toContain('data-vt-part="overlay"')
    expect(temporaryHtml).toContain('data-vt-part="navigation-drawer"')
    expect(temporaryHtml).toContain('data-temporary')
    expect(temporaryHtml).toContain('临时菜单')
  })

  it('无障碍：展开的抽屉无 axe 违规', async () => {
    mountDrawer(
      { permanent: true, 'aria-label': '主导航' },
      { default: () => h('a', { href: '/home' }, '首页') }
    )
    await nextTick()
    const results = await axe(document.body, axeRules)
    expect(results).toHaveNoViolations()
  })
})

describe('VtBreadcrumbs', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''
  })

  it('items 渲染 nav[aria-label] > ol > li，分隔符与最后一项 aria-current=page', () => {
    const wrapper = mountBreadcrumbs({
      items: [
        { title: '首页', href: '/' },
        { title: '组件库', href: '/components' },
        { title: '面包屑' }
      ]
    })
    const nav = wrapper.find('[data-vt-part="breadcrumbs"]')
    expect(nav.exists()).toBe(true)
    expect(nav.element.tagName).toBe('NAV')
    expect(nav.attributes('aria-label')).toBe('Breadcrumb')

    const list = nav.find('ol[data-vt-part="breadcrumbs-list"]')
    expect(list.exists()).toBe(true)
    expect(list.findAll(':scope > li')).toHaveLength(5)

    const items = nav.findAll('li[data-vt-part="breadcrumbs-item"]')
    expect(items).toHaveLength(3)
    expect(items[0].find('a').attributes('href')).toBe('/')
    expect(items[0].text()).toBe('首页')
    expect(items[0].attributes('aria-current')).toBeUndefined()

    const dividers = nav.findAll('li[data-vt-part="breadcrumbs-divider"]')
    expect(dividers).toHaveLength(2)
    expect(dividers[0].text()).toBe('/')
    expect(dividers[0].attributes('aria-hidden')).toBe('true')

    const last = items[2]
    expect(last.attributes('aria-current')).toBe('page')
    expect(last.attributes('data-active')).toBe('')
    expect(last.find('a').exists()).toBe(false)
    expect(last.text()).toBe('面包屑')
  })

  it('aria-label 属性覆盖默认值；ariaLabel 属性也可用', () => {
    const attrWrapper = mountBreadcrumbs({
      items: [{ title: '首页' }],
      'aria-label': '位置导航'
    })
    expect(attrWrapper.find('nav').attributes('aria-label')).toBe('位置导航')

    const propWrapper = mountBreadcrumbs({
      items: [{ title: '首页' }],
      ariaLabel: '面包屑路径'
    })
    expect(propWrapper.find('nav').attributes('aria-label')).toBe('面包屑路径')
  })

  it('items 支持字符串、to、disabled、class；divider 与 activeClass 生效', () => {
    const wrapper = mountBreadcrumbs({
      items: [
        '首页',
        { title: '管理', to: { path: '/admin' }, disabled: true, class: 'custom-item' },
        { title: '用户', to: '/users' }
      ],
      divider: '›',
      activeClass: 'is-active'
    })
    const nav = wrapper.find('nav')
    const items = nav.findAll('li[data-vt-part="breadcrumbs-item"]')
    expect(items).toHaveLength(3)
    expect(items[0].text()).toBe('首页')

    const admin = items[1]
    expect(admin.classes()).toContain('custom-item')
    expect(admin.attributes('data-disabled')).toBe('')
    expect(admin.find('a').attributes('href')).toBe('/admin')
    expect(admin.find('a').attributes('aria-disabled')).toBe('true')
    expect(admin.find('a').attributes('tabindex')).toBe('-1')

    expect(nav.findAll('li[data-vt-part="breadcrumbs-divider"]')[0].text()).toBe('›')
    expect(items[2].classes()).toContain('is-active')
    expect(items[2].attributes('aria-current')).toBe('page')
    expect(items[2].find('a').attributes('href')).toBe('/users')
  })

  it('#item 与 #divider 插槽接收归一化条目与索引', () => {
    const wrapper = mountBreadcrumbs(
      { items: ['首页', '当前页'] },
      {
        item: ({ item, index }: { item: { title?: string }; index: number }) =>
          h('button', { class: 'slot-item', type: 'button' }, `${index}:${item.title}`),
        divider: ({ index }: { index: number }) => h('span', { class: 'slot-divider' }, `d${index}`)
      }
    )
    const nav = wrapper.find('nav')
    const items = nav.findAll('li[data-vt-part="breadcrumbs-item"]')
    expect(items).toHaveLength(2)
    expect(items[0].find('.slot-item').text()).toBe('0:首页')
    expect(items[1].find('.slot-item').text()).toBe('1:当前页')
    expect(items[1].attributes('aria-current')).toBe('page')
    expect(nav.find('.slot-divider').text()).toBe('d0')
    expect(nav.find('.slot-divider').element.closest('li')!.getAttribute('aria-hidden')).toBe(
      'true'
    )
  })

  it('bgColor：语义色映射到 --vt-color-*，任意 CSS 颜色原样写入内联背景', () => {
    const semantic = mountBreadcrumbs({ items: [{ title: '首页' }], bgColor: 'primary' })
    expect((semantic.find('nav').element as HTMLElement).style.backgroundColor).toBe(
      'var(--vt-color-primary)'
    )

    const custom = mountBreadcrumbs({ items: [{ title: '首页' }], bgColor: '#ff0000' })
    expect((custom.find('nav').element as HTMLElement).style.backgroundColor).toMatch(
      /^(#ff0000|rgb\(255,\s*0,\s*0\))$/
    )
  })

  it('空 items 仍输出 nav > ol，不产生条目与分隔符', () => {
    const wrapper = mountBreadcrumbs({ items: [] })
    expect(wrapper.find('nav').exists()).toBe(true)
    expect(wrapper.find('ol').exists()).toBe(true)
    expect(wrapper.findAll('li')).toHaveLength(0)
  })

  it('SSR：一次 renderToString 输出 nav / ol / li 与 aria-current', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(VtBreadcrumbs, {
            items: [{ title: '首页', href: '/' }, { title: '详情' }]
          })
      })
    )
    expect(html).toContain('<nav')
    expect(html).toContain('data-vt-part="breadcrumbs"')
    expect(html).toContain('aria-label="Breadcrumb"')
    expect(html).toContain('<ol')
    expect(html).toContain('aria-current="page"')
    expect(html).toContain('href="/"')
  })

  it('无障碍：面包屑无 axe 违规', async () => {
    mountBreadcrumbs({
      items: [
        { title: '首页', href: '/' },
        { title: '组件库', href: '/components' },
        { title: '面包屑' }
      ]
    })
    const results = await axe(document.body, axeRules)
    expect(results).toHaveNoViolations()
  })
})

describe('VtOverlay', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''
  })

  function mountControlledOverlay(
    props: Record<string, unknown> = {},
    slots: Record<string, unknown> = {}
  ) {
    const open = ref(false)
    const wrapper = track(
      mount(
        defineComponent({
          setup() {
            return () =>
              h(
                VtOverlay,
                {
                  ...props,
                  modelValue: open.value,
                  'onUpdate:modelValue': (v: boolean) => (open.value = v)
                },
                { default: () => '浮层内容', ...slots }
              )
          }
        }),
        { attachTo: document.body }
      )
    )
    return { open, wrapper }
  }

  it('默认关闭不渲染；打开后 Portal 到 body，role=presentation，遮罩默认 opacity 0.32', async () => {
    const { open } = mountControlledOverlay()
    await nextTick()
    expect(queryOverlay()).toBeNull()

    open.value = true
    await nextTick()
    await flush()

    const overlay = queryOverlay()!
    expect(overlay).not.toBeNull()
    expect(overlay.getAttribute('role')).toBe('presentation')
    expect(overlay.getAttribute('data-state')).toBe('open')
    expect(overlay.style.zIndex).toBe('2000')

    const scrim = queryScrim()!
    expect(scrim).not.toBeNull()
    expect(scrim.getAttribute('aria-hidden')).toBe('true')
    expect(scrim.style.opacity).toBe('0.32')

    const content = document.body.querySelector('[data-vt-part="overlay-content"]')
    expect(content?.textContent).toContain('浮层内容')
  })

  it('点击遮罩关闭并 emit update:modelValue(false) / click:outside；点击内容不关闭', async () => {
    const { open, wrapper } = mountControlledOverlay(
      {},
      {
        default: () => h('button', { class: 'inside', type: 'button' }, '里面')
      }
    )
    open.value = true
    await nextTick()
    await flush()

    const inside = document.body.querySelector<HTMLButtonElement>('.inside')!
    inside.click()
    await nextTick()
    expect(open.value).toBe(true)
    expect(queryOverlay()).not.toBeNull()

    queryScrim()!.click()
    await nextTick()
    await flush()

    expect(open.value).toBe(false)
    expect(queryOverlay()).toBeNull()
    const overlay = wrapper.findComponent(VtOverlay)
    expect(overlay.emitted('update:modelValue')?.at(-1)).toEqual([false])
    expect(overlay.emitted('click:outside')?.at(-1)?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('Escape 关闭浮层并 emit update:modelValue(false)', async () => {
    const { open, wrapper } = mountControlledOverlay()
    open.value = true
    await nextTick()
    await flush()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    await flush()

    expect(open.value).toBe(false)
    expect(queryOverlay()).toBeNull()
    expect(wrapper.findComponent(VtOverlay).emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('persistent：遮罩点击与 Escape 都不关闭、不 emit', async () => {
    const { open, wrapper } = mountControlledOverlay({ persistent: true })
    open.value = true
    await nextTick()
    await flush()

    queryScrim()!.click()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    await flush()

    expect(open.value).toBe(true)
    expect(queryOverlay()).not.toBeNull()
    expect(wrapper.findComponent(VtOverlay).emitted('update:modelValue')).toBeUndefined()
  })

  it('color / opacity / zIndex / contentClass 与 scrim=false', async () => {
    const colored = mountControlledOverlay({
      color: 'primary',
      opacity: 0.5,
      zIndex: 3000,
      contentClass: 'my-content'
    })
    colored.open.value = true
    await nextTick()
    await flush()

    const overlay = queryOverlay()!
    expect(overlay.style.zIndex).toBe('3000')
    const scrim = queryScrim()!
    expect(scrim.style.backgroundColor).toBe('var(--vt-color-primary)')
    expect(scrim.style.opacity).toBe('0.5')
    expect(
      document.body
        .querySelector('[data-vt-part="overlay-content"]')!
        .classList.contains('my-content')
    ).toBe(true)

    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''

    const noScrim = mountControlledOverlay({ scrim: false })
    noScrim.open.value = true
    await nextTick()
    await flush()
    expect(queryOverlay()).not.toBeNull()
    expect(queryScrim()).toBeNull()
  })

  it('absolute / contained 时不传送，留在原组件树内并打上定位钩子', async () => {
    const absolute = mountControlledOverlay({ absolute: true })
    absolute.open.value = true
    await nextTick()
    await flush()
    expect(absolute.wrapper.find('.vt-overlay').exists()).toBe(true)
    expect(absolute.wrapper.find('.vt-overlay').attributes('data-absolute')).toBe('')
    expect(absolute.wrapper.find('.vt-overlay').attributes('data-contained')).toBeUndefined()

    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''

    const contained = mountControlledOverlay({ contained: true })
    contained.open.value = true
    await nextTick()
    await flush()
    expect(contained.wrapper.find('.vt-overlay').exists()).toBe(true)
    expect(contained.wrapper.find('.vt-overlay').attributes('data-contained')).toBe('')
  })

  it('SSR：打开状态一次 renderToString 输出内联浮层结构', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(VtOverlay, { modelValue: true }, () => '服务端浮层')
      })
    )
    expect(html).toContain('data-vt-part="overlay"')
    expect(html).toContain('role="presentation"')
    expect(html).toContain('data-vt-part="overlay-scrim"')
    expect(html).toContain('服务端浮层')
    expect(html.match(/data-vt-part="overlay"/g)).toHaveLength(1)
  })

  it('无障碍：带内容的浮层无 axe 违规', async () => {
    const { open } = mountControlledOverlay(
      {},
      {
        default: () => h('button', { type: 'button' }, '确认')
      }
    )
    open.value = true
    await nextTick()
    await flush()
    const results = await axe(document.body, axeRules)
    expect(results).toHaveNoViolations()
  })
})
