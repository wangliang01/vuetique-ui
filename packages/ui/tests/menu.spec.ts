import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtBtn, VtMenu } from '../src'
import { parseMenuLocation, parseMenuOffset, toCssUnit } from '../src/utils/menu'

const ITEMS = ['编辑', '复制', '删除']

type MenuProps = Record<string, unknown>

/** 宿主：VtBtn 触发器（#activator 插槽）+ 三个可聚焦的菜单项 */
function mountMenu(
  menuProps: MenuProps = {},
  options: { items?: string[]; attach?: boolean } = {}
) {
  const items = options.items ?? ITEMS
  const Host = defineComponent({
    name: 'MenuHost',
    setup() {
      return () =>
        h('div', { class: 'host' }, [
          h(VtMenu, menuProps, {
            activator: ({ props: activatorProps }: { props: Record<string, unknown> }) =>
              h(VtBtn, { ...activatorProps, class: 'trigger' }, () => '打开菜单'),
            default: () =>
              items.map((text) => h('button', { type: 'button', class: 'item', key: text }, text))
          })
        ])
    }
  })
  const wrapper = mount(Host, options.attach === false ? {} : { attachTo: document.body })
  return { wrapper, trigger: () => wrapper.find('.trigger').element as HTMLElement }
}

function content(): HTMLElement | null {
  return document.body.querySelector('.vt-menu-content')
}

function pointerDown(target: EventTarget) {
  target.dispatchEvent(new Event('pointerdown', { bubbles: true }))
}

function keydown(target: EventTarget, key: string, init: KeyboardEventInit = {}) {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  )
}

async function flush() {
  await nextTick()
  await nextTick()
}

/** 收集打开菜单所需的所有公开行为 */
describe('VtMenu（默认皮肤）', () => {
  const mounted: VueWrapper[] = []

  afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  function setup(menuProps: MenuProps = {}, options: { items?: string[]; attach?: boolean } = {}) {
    const result = mountMenu(menuProps, options)
    mounted.push(result.wrapper)
    return result
  }

  /* ---------- 基础与 DOM 结构 ---------- */

  it('默认关闭：触发器带 aria-haspopup="menu" / aria-expanded="false"，内容尚未挂载', () => {
    const { trigger } = setup()
    const el = trigger()
    expect(el.tagName).toBe('BUTTON')
    expect(el.getAttribute('aria-haspopup')).toBe('menu')
    expect(el.getAttribute('aria-expanded')).toBe('false')
    expect(el.getAttribute('aria-controls')).toBeNull()
    expect(content()).toBeNull()
  })

  it('点击触发器打开：内容 Teleport 到 body，输出菜单钩子与 aria 关联；再次点击关闭', async () => {
    const { trigger } = setup()
    const el = trigger()

    pointerDown(el)
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()

    const popover = content()!
    expect(popover).not.toBeNull()
    expect(popover.parentElement).toBe(document.body)
    expect(el.getAttribute('aria-expanded')).toBe('true')
    expect(el.getAttribute('aria-controls')).toBe(popover.id)
    expect(popover.id).toBeTruthy()
    expect(popover.getAttribute('data-vt-part')).toBe('menu-content')
    expect(popover.getAttribute('data-state')).toBe('open')
    expect(popover.getAttribute('data-placement')).toBe('bottom-start')
    expect(popover.getAttribute('data-side')).toBe('bottom')
    expect(popover.getAttribute('data-align')).toBe('start')
    expect(popover.getAttribute('data-location-strategy')).toBe('connected')
    expect(popover.getAttribute('data-transition')).toBe('dialog-transition')
    expect(popover.getAttribute('tabindex')).toBe('-1')
    expect(popover.classList.contains('vt-menu-content')).toBe(true)
    expect(popover.querySelectorAll('.item')).toHaveLength(3)
    expect(popover.style.position).toBe('absolute')

    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(content()).toBeNull()
    expect(el.getAttribute('aria-expanded')).toBe('false')
    expect(el.getAttribute('aria-controls')).toBeNull()
  })

  /* ---------- 关闭：外点 / Esc / close-on-content-click ---------- */

  it('点击外部（pointerdown）关闭；点击内容内部不关闭', async () => {
    const { trigger, wrapper } = setup({ closeOnContentClick: false })
    const el = trigger()
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()

    pointerDown(content()!)
    await flush()
    expect(content()).not.toBeNull()

    // 触发器本身不算外部（pointerdown 被豁免）
    pointerDown(el)
    await flush()
    expect(content()).not.toBeNull()

    pointerDown(document.body)
    await flush()
    expect(content()).toBeNull()
    expect(content()).toBeNull()
    expect(wrapper.find('.trigger').attributes('aria-expanded')).toBe('false')
  })

  it('Esc 关闭，焦点归还触发器', async () => {
    const { trigger } = setup()
    const el = trigger()
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(document.activeElement).toBe(content()!.querySelector('.item'))

    keydown(document, 'Escape')
    await flush()
    expect(content()).toBeNull()
    expect(document.activeElement).toBe(el)
  })

  it('close-on-content-click 默认 true：点击内容关闭；显式 false 时保持打开', async () => {
    const { trigger } = setup()
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    content()!
      .querySelector('.item')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(content()).toBeNull()

    const second = setup({ closeOnContentClick: false })
    second.trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    content()!
      .querySelector('.item')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(content()).not.toBeNull()
  })

  /* ---------- 焦点与键盘 ---------- */

  it('打开后焦点落在第一个可聚焦子元素；方向键 / Home / End 在项间循环', async () => {
    const { trigger } = setup()
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    const popover = content()!
    const items = Array.from(popover.querySelectorAll<HTMLElement>('.item'))
    expect(document.activeElement).toBe(items[0])

    keydown(items[0], 'ArrowDown')
    expect(document.activeElement).toBe(items[1])
    keydown(items[1], 'ArrowDown')
    expect(document.activeElement).toBe(items[2])
    keydown(items[2], 'ArrowDown')
    expect(document.activeElement).toBe(items[0])
    keydown(items[0], 'ArrowUp')
    expect(document.activeElement).toBe(items[2])
    keydown(items[2], 'End')
    expect(document.activeElement).toBe(items[2])
    keydown(items[2], 'Home')
    expect(document.activeElement).toBe(items[0])
  })

  it('内容里 Tab 顺序移动，到达末尾后关闭并把焦点还给触发器', async () => {
    const { trigger } = setup()
    const el = trigger()
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    const items = Array.from(content()!.querySelectorAll<HTMLElement>('.item'))
    expect(document.activeElement).toBe(items[0])

    keydown(items[0], 'Tab')
    expect(document.activeElement).toBe(items[1])
    keydown(items[1], 'Tab')
    expect(document.activeElement).toBe(items[2])

    const last = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    items[2].dispatchEvent(last)
    await flush()
    expect(content()).toBeNull()
    expect(document.activeElement).toBe(el)
  })

  it('内容没有可聚焦项时，打开后聚焦内容容器本身', async () => {
    const { trigger } = setup({}, { items: [] })
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(document.activeElement).toBe(content())
  })

  it('触发器键盘：ArrowDown / ArrowUp 打开并聚焦首项 / 末项；Tab 展开时移入内容', async () => {
    const first = setup()
    const el = first.trigger()
    keydown(el, 'ArrowDown')
    await flush()
    let items = Array.from(content()!.querySelectorAll<HTMLElement>('.item'))
    expect(document.activeElement).toBe(items[0])
    keydown(document, 'Escape')
    await flush()

    keydown(el, 'ArrowUp')
    await flush()
    items = Array.from(document.querySelectorAll<HTMLElement>('.vt-menu-content .item'))
    expect(document.activeElement).toBe(items[2])
    keydown(document, 'Escape')
    await flush()

    keydown(el, 'ArrowDown')
    await flush()
    keydown(el, 'Tab')
    await flush()
    expect(document.activeElement).toBe(
      document.querySelector<HTMLElement>('.vt-menu-content .item')
    )
  })

  it('Enter 触发内容关闭（closeOnContentClick 开启时）', async () => {
    const { trigger } = setup()
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    const item = content()!.querySelector('.item')!
    keydown(item, 'Enter')
    await flush()
    expect(content()).toBeNull()
  })

  /* ---------- 受控 / 禁用 ---------- */

  it('v-model 受控：初始 modelValue=true 即展开，点击后发出 update:modelValue(false)', async () => {
    const onUpdate = vi.fn()
    const { trigger } = setup({ modelValue: true, 'onUpdate:modelValue': onUpdate })
    await flush()
    expect(content()).not.toBeNull()
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(onUpdate).toHaveBeenCalledWith(false)
    // 受控：父组件没更新值，保持打开
    expect(content()).not.toBeNull()
  })

  it('非受控模式发出 update:modelValue 事件', async () => {
    const onUpdate = vi.fn()
    const { trigger } = setup({ 'onUpdate:modelValue': onUpdate })
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(onUpdate).toHaveBeenLastCalledWith(true)
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(onUpdate).toHaveBeenLastCalledWith(false)
    expect(content()).toBeNull()
  })

  it('disabled：点击 / 方向键都不能打开，触发器带 aria-disabled', async () => {
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            VtMenu,
            { disabled: true },
            {
              activator: ({ props }: { props: Record<string, unknown> }) =>
                h('button', { ...props, type: 'button', class: 'trigger' }, '打开'),
              default: () => h('button', { type: 'button', class: 'item' }, '项')
            }
          )
      }
    })
    const wrapper = mount(Host, { attachTo: document.body })
    mounted.push(wrapper)
    const el = wrapper.find('.trigger').element as HTMLElement
    expect(el.getAttribute('aria-disabled')).toBe('true')
    expect(el.getAttribute('aria-expanded')).toBe('false')
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    keydown(el, 'ArrowDown')
    await flush()
    expect(content()).toBeNull()
  })

  /* ---------- activator 外部绑定 ---------- */

  it('activator="parent"：从 VtBtn 的内容 span 爬到 button，写入并还原 aria 属性', async () => {
    const Host = defineComponent({
      setup() {
        return () =>
          h('div', [
            h(VtBtn, { class: 'parent-btn' }, () =>
              h(
                VtMenu,
                { activator: 'parent' },
                { default: () => h('div', { class: 'inside' }, '菜单内容') }
              )
            )
          ])
      }
    })
    const wrapper = mount(Host, { attachTo: document.body })
    mounted.push(wrapper)
    await flush()

    const btn = wrapper.find('.parent-btn').element as HTMLButtonElement
    const anchor = btn.querySelector('[data-vt-part="menu-trigger-anchor"]')
    expect(anchor).not.toBeNull()
    expect((anchor as HTMLElement).hidden).toBe(true)
    expect(btn.getAttribute('aria-haspopup')).toBe('menu')
    expect(btn.getAttribute('aria-expanded')).toBe('false')

    btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(btn.getAttribute('aria-expanded')).toBe('true')
    const popover = document.body.querySelector('.vt-menu-content') as HTMLElement
    expect(popover).not.toBeNull()
    expect(btn.getAttribute('aria-controls')).toBe(popover.id)

    btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(document.body.querySelector('.vt-menu-content')).toBeNull()
    expect(btn.getAttribute('aria-expanded')).toBe('false')

    // 卸载还原绑定时写入的属性
    wrapper.unmount()
    mounted.splice(mounted.indexOf(wrapper), 1)
    expect(btn.getAttribute('aria-haspopup')).toBeNull()
    expect(btn.getAttribute('aria-expanded')).toBeNull()
    expect(btn.getAttribute('aria-controls')).toBeNull()
  })

  it('activator 支持 CSS 选择器和元素引用', async () => {
    const external = document.createElement('button')
    external.id = 'ext-trigger'
    document.body.appendChild(external)
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            VtMenu,
            { activator: '#ext-trigger' },
            { default: () => h('div', { class: 'by-id' }, '一') }
          )
      }
    })
    const wrapper = mount(Host, { attachTo: document.body })
    mounted.push(wrapper)
    await flush()
    expect(external.getAttribute('aria-haspopup')).toBe('menu')
    external.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(document.body.querySelector('.by-id')).not.toBeNull()
    external.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(document.body.querySelector('.by-id')).toBeNull()
    wrapper.unmount()
    mounted.splice(mounted.indexOf(wrapper), 1)

    const target = document.createElement('a')
    document.body.appendChild(target)
    const wrapper2 = mount(
      defineComponent({
        setup() {
          return () =>
            h(VtMenu, { activator: target }, { default: () => h('div', { class: 'by-el' }, '二') })
        }
      }),
      { attachTo: document.body }
    )
    mounted.push(wrapper2)
    await flush()
    expect(target.getAttribute('aria-haspopup')).toBe('menu')
    target.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(document.body.querySelector('.by-el')).not.toBeNull()
  })

  /* ---------- location / offset / 尺寸 / class ---------- */

  it('location 映射到 Floating UI placement（bottom / bottom end / bottom center / top / start / end）', async () => {
    const cases: Array<[string, string]> = [
      ['bottom', 'bottom-start'],
      ['bottom end', 'bottom-end'],
      ['bottom center', 'bottom'],
      ['top', 'top-start'],
      ['start', 'left-start'],
      ['end', 'right-start']
    ]
    for (const [location, placement] of cases) {
      const { trigger, wrapper } = setup({ location })
      trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await flush()
      const popover = content()!
      expect(popover.getAttribute('data-placement'), location).toBe(placement)
      expect(popover.getAttribute('data-location'), location).toBe(location)
      wrapper.unmount()
      mounted.splice(mounted.indexOf(wrapper), 1)
    }
  })

  it('offset 生效且不破坏 Floating UI 内联定位（默认 2px 对齐 默认主题默认值）', async () => {
    // happy-dom 没有真实布局，Floating UI 坐标恒为 0，具体间距由 parseMenuOffset 单测覆盖
    const { trigger, wrapper } = setup()
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    const defaultStyle = content()!.getAttribute('style') ?? ''
    expect(defaultStyle).toContain('position: absolute')
    expect(defaultStyle).toContain('transform: translate(')
    wrapper.unmount()
    mounted.splice(mounted.indexOf(wrapper), 1)

    const { trigger: trigger2 } = setup({ offset: '12px 8px' })
    trigger2().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(content()!.getAttribute('style') ?? '').toContain('position: absolute')
  })

  it('content-class / width / max-width / min-width / class / style / 其他 attrs 落在浮层上', async () => {
    const { trigger } = setup({
      contentClass: 'my-menu',
      width: 180,
      maxWidth: '380px',
      minWidth: '16rem',
      class: 'extra-class',
      style: { color: 'red' },
      'data-test': 'menu-root'
    })
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    const popover = content()!
    expect(popover.classList.contains('vt-menu-content')).toBe(true)
    expect(popover.classList.contains('my-menu')).toBe(true)
    expect(popover.classList.contains('extra-class')).toBe(true)
    expect(popover.getAttribute('data-test')).toBe('menu-root')
    expect(popover.style.width).toBe('180px')
    expect(popover.style.maxWidth).toBe('380px')
    expect(popover.style.minWidth).toBe('16rem')
    expect(popover.style.color).toBe('red')
  })

  it('transition 与 location-strategy="static"：static 时不写定位样式，交给 content-class', async () => {
    const { trigger } = setup({ transition: 'scale-transition', locationStrategy: 'static' })
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    const popover = content()!
    expect(popover.getAttribute('data-transition')).toBe('scale-transition')
    expect(popover.getAttribute('data-location-strategy')).toBe('static')
    expect(popover.style.position).toBe('')
    expect(popover.style.transform).toBe('')
  })

  /* ---------- 悬停 ---------- */

  it('open-on-hover：悬停延迟打开、移出延迟关闭；移入内容取消关闭', async () => {
    const { trigger } = setup({ openOnHover: true })
    const el = trigger()
    vi.useFakeTimers()

    el.dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(299)
    await nextTick()
    expect(content()).toBeNull()
    vi.advanceTimersByTime(1)
    await flush()
    expect(content()).not.toBeNull()

    el.dispatchEvent(new MouseEvent('mouseleave'))
    vi.advanceTimersByTime(200)
    content()!.dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(250)
    await flush()
    expect(content()).not.toBeNull()

    content()!.dispatchEvent(new MouseEvent('mouseleave'))
    vi.advanceTimersByTime(249)
    await flush()
    expect(content()).not.toBeNull()
    vi.advanceTimersByTime(1)
    await flush()
    expect(content()).toBeNull()
  })

  it('open-on-hover 下点击触发器不切换（openOnClick 默认跟随 openOnHover 为 false）', async () => {
    const { trigger } = setup({ openOnHover: true })
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    expect(content()).toBeNull()
  })

  /* ---------- 解析函数 ---------- */

  it('parseMenuLocation / parseMenuOffset / toCssUnit 对齐 Vuetify 语义', () => {
    expect(parseMenuLocation('bottom')).toBe('bottom-start')
    expect(parseMenuLocation('top')).toBe('top-start')
    expect(parseMenuLocation('bottom end')).toBe('bottom-end')
    expect(parseMenuLocation('top start')).toBe('top-start')
    expect(parseMenuLocation('bottom left')).toBe('bottom-start')
    expect(parseMenuLocation('bottom right')).toBe('bottom-end')
    expect(parseMenuLocation('bottom center')).toBe('bottom')
    expect(parseMenuLocation('start')).toBe('left-start')
    expect(parseMenuLocation('end')).toBe('right-start')
    expect(parseMenuLocation('left')).toBe('left-start')
    expect(parseMenuLocation('right center')).toBe('right')
    expect(parseMenuLocation('center')).toBe('bottom')

    expect(parseMenuOffset(2)).toBe(2)
    expect(parseMenuOffset('12px')).toEqual([12, 0])
    expect(parseMenuOffset('12px 8px')).toEqual([12, 8])
    expect(parseMenuOffset([8, 4])).toEqual([8, 4])
    expect(parseMenuOffset(['8px', '4'])).toEqual([8, 4])
    expect(parseMenuOffset(undefined)).toBe(0)

    expect(toCssUnit(180)).toBe('180px')
    expect(toCssUnit('180')).toBe('180px')
    expect(toCssUnit('180px')).toBe('180px')
    expect(toCssUnit('50%')).toBe('50%')
    expect(toCssUnit('')).toBeUndefined()
    expect(toCssUnit(undefined)).toBeUndefined()
    expect(toCssUnit('Infinity')).toBeUndefined()
  })

  /* ---------- 无障碍与 SSR ---------- */

  it('展开状态通过 axe 无障碍检查', async () => {
    const { wrapper, trigger } = setup()
    trigger().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flush()
    const axeRules = { rules: { region: { enabled: false } } }
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    expect(await axe(content()!, axeRules)).toHaveNoViolations()
  })

  it('SSR 输出触发器结构，客户端 hydrate 无 mismatch 警告', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const App = {
      render: () =>
        h(
          VtMenu,
          {},
          {
            activator: ({ props }: { props: Record<string, unknown> }) =>
              h(VtBtn, { ...props }, () => '打开菜单'),
            default: () => h('div', { class: 'ssr-content' }, '内容')
          }
        )
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('aria-haspopup="menu"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('ssr-content')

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
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('无 activator 插槽时（纯受控）也能由外部状态打开内容', async () => {
    const open = ref(false)
    const Host = defineComponent({
      setup() {
        return () =>
          h('div', [
            h('button', { class: 'outside', onClick: () => (open.value = !open.value) }, '开关'),
            h(
              VtMenu,
              { modelValue: open.value, 'onUpdate:modelValue': (v: boolean) => (open.value = v) },
              {
                default: () => h('div', { class: 'controlled-content' }, '受控内容')
              }
            )
          ])
      }
    })
    const wrapper = mount(Host, { attachTo: document.body })
    mounted.push(wrapper)
    expect(document.body.querySelector('.controlled-content')).toBeNull()
    ;(wrapper.find('.outside').element as HTMLElement).dispatchEvent(
      new MouseEvent('click', { bubbles: true })
    )
    await flush()
    expect(document.body.querySelector('.controlled-content')).not.toBeNull()
    // 外点关闭并回写 v-model
    pointerDown(document.body)
    await flush()
    expect(document.body.querySelector('.controlled-content')).toBeNull()
    expect(open.value).toBe(false)
  })
})
