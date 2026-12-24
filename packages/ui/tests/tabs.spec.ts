import { describe, expect, it, vi } from 'vitest'
import { VtTab, VtTabs, VtWindow, VtWindowItem } from '../src'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { toSkinTransition } from '../src/components/tabsContext'

function mountTabs(options: Record<string, unknown> = {}, tabs?: Array<Record<string, unknown>>) {
  const items = tabs ?? [
    { value: 'one', text: 'One' },
    { value: 'two', text: 'Two' },
    { value: 'three', text: 'Three' }
  ]
  return mount(VtTabs, {
    props: options,
    slots: {
      default: () => items.map((tab) => h(VtTab, { key: String(tab.value), ...tab }))
    }
  })
}

function mountWindow(
  options: Record<string, unknown> = {},
  items: Array<Record<string, unknown>> = [
    { value: 'one', text: 'First panel' },
    { value: 'two', text: 'Second panel' },
    { value: 'three', text: 'Third panel' }
  ]
) {
  return mount(VtWindow, {
    props: options,
    slots: {
      default: () =>
        items.map((item) =>
          h(
            VtWindowItem,
            { key: String(item.value), value: item.value, eager: item.eager },
            { default: () => item.text }
          )
        )
    }
  })
}

function lastEmitted(wrapper: VueWrapper, event: string): unknown {
  const emitted = wrapper.emitted(event)
  return emitted?.[emitted.length - 1]?.[0]
}

async function pressKey(wrapper: VueWrapper, key: string) {
  const active = wrapper.find('[data-vt-part="tab"][data-state="active"]')
  const target = active.exists() ? active : wrapper.find('[data-vt-part="tab"]')
  await target.trigger('keydown', { key })
  await nextTick()
}

function touchEvent(type: string, x: number, y = 0): Event {
  const event = new Event(type)
  Object.defineProperty(event, 'changedTouches', { value: [{ clientX: x, clientY: y }] })
  return event
}

function swipe(wrapper: VueWrapper, fromX: number, fromY: number, toX: number, toY: number) {
  const root = wrapper.find('[data-vt-part="window"]').element
  root.dispatchEvent(touchEvent('touchstart', fromX, fromY))
  root.dispatchEvent(touchEvent('touchend', toX, toY))
}

describe('VtTabs / VtTab 默认属性与 DOM 钩子', () => {
  it('tablist 语义、默认密度/对齐/颜色与 tab/slider 部件钩子', async () => {
    const wrapper = mountTabs()
    await nextTick()
    const root = wrapper.find('[data-vt-part="tabs"]')
    expect(root.exists()).toBe(true)
    expect(root.attributes('role')).toBe('tablist')
    expect(root.attributes('aria-orientation')).toBe('horizontal')
    expect(root.attributes('data-direction')).toBe('horizontal')
    expect(root.attributes('data-density')).toBe('comfortable')
    expect(root.attributes('data-align-tabs')).toBe('start')
    expect(root.attributes('data-color')).toBe('primary')
    expect(root.attributes('data-show-arrows')).toBe('never')
    expect(root.attributes('data-grow')).toBeUndefined()

    const tabs = wrapper.findAll('[data-vt-part="tab"]')
    expect(tabs).toHaveLength(3)
    expect(tabs[0].attributes('role')).toBe('tab')
    expect(tabs[0].element.tagName).toBe('BUTTON')
    expect(tabs[0].attributes('type')).toBe('button')
    expect(tabs[0].attributes('aria-selected')).toBe('true')
    expect(tabs[0].attributes('data-state')).toBe('active')
    expect(tabs[0].attributes('tabindex')).toBe('0')
    expect(tabs[0].attributes('id')).toBeTruthy()
    expect(tabs[1].attributes('aria-selected')).toBe('false')
    expect(tabs[1].attributes('data-state')).toBeUndefined()
    expect(tabs[1].attributes('tabindex')).toBe('-1')
    expect(tabs[1].text()).toBe('Two')

    const sliders = wrapper.findAll('[data-vt-part="tabs-slider"]')
    expect(sliders).toHaveLength(3)
    expect(sliders[0].attributes('aria-hidden')).toBe('true')
  })

  it('未受控：默认选中第一项，点击切换并触发 update:modelValue', async () => {
    const wrapper = mountTabs()
    await nextTick()
    expect(wrapper.find('[data-state="active"]').text()).toBe('One')
    await wrapper.findAll('[data-vt-part="tab"]')[1].trigger('click')
    expect(lastEmitted(wrapper, 'update:modelValue')).toBe('two')
    expect(wrapper.find('[data-vt-part="tab"][data-state="active"]').text()).toBe('Two')
    expect(wrapper.findAll('[data-vt-part="tab"]')[0].attributes('aria-selected')).toBe('false')
  })

  it('受控：只反映 modelValue，点击仅派发事件，更新 prop 后切换', async () => {
    const wrapper = mountTabs({ modelValue: 'two' })
    expect(wrapper.find('[data-vt-part="tab"][data-state="active"]').text()).toBe('Two')
    await wrapper.findAll('[data-vt-part="tab"]')[0].trigger('click')
    expect(lastEmitted(wrapper, 'update:modelValue')).toBe('one')
    expect(wrapper.find('[data-vt-part="tab"][data-state="active"]').text()).toBe('Two')
    await wrapper.setProps({ modelValue: 'one' })
    expect(wrapper.find('[data-vt-part="tab"][data-state="active"]').text()).toBe('One')
  })

  it('mandatory=false 时初始无选中项，首个可用项仍可被 Tab 聚焦', () => {
    const wrapper = mountTabs({ mandatory: false })
    const tabs = wrapper.findAll('[data-vt-part="tab"]')
    expect(wrapper.find('[data-state="active"]').exists()).toBe(false)
    expect(tabs[0].attributes('aria-selected')).toBe('false')
    expect(tabs[0].attributes('tabindex')).toBe('0')
    expect(tabs[1].attributes('tabindex')).toBe('-1')
  })

  it('text / icon / prependIcon / href / to：内容、图标优先级与链接渲染', async () => {
    const wrapper = mount(VtTabs, {
      slots: {
        default: () => [
          h(VtTab, { value: 'a', text: 'Text only' }),
          h(VtTab, { value: 'b', text: 'Icon tab', icon: 'home', prependIcon: 'star' }),
          h(VtTab, { value: 'c', text: 'Link', href: '/link' })
        ]
      }
    })
    const tabs = wrapper.findAll('[data-vt-part="tab"]')
    expect(tabs[0].text()).toBe('Text only')
    expect(tabs[0].find('[data-vt-part="tab-icon"]').exists()).toBe(false)
    expect(tabs[1].findAll('[data-vt-part="tab-icon"]')).toHaveLength(1)
    expect(tabs[2].element.tagName).toBe('A')
    expect(tabs[2].attributes('href')).toBe('/link')
    expect(tabs[2].attributes('type')).toBeUndefined()

    const navigate = vi.fn()
    const FakeRouterLink = {
      name: 'RouterLink',
      useLink: () => ({
        route: { value: { href: '/router-target' } },
        navigate
      }),
      render() {
        return h('a', this.$slots.default?.())
      }
    }
    const routed = mount(VtTabs, {
      global: { components: { RouterLink: FakeRouterLink } },
      slots: {
        default: () => [h(VtTab, { value: 'r', to: '/router-target', text: 'Routed' })]
      }
    })
    const routedTab = routed.find('[data-vt-part="tab"]')
    expect(routedTab.element.tagName).toBe('A')
    expect(routedTab.attributes('href')).toBe('/router-target')
    await routedTab.trigger('click')
    expect(navigate).toHaveBeenCalledTimes(1)
    expect(lastEmitted(routed, 'update:modelValue')).toBe('r')
  })
})

describe('VtTabs 键盘导航', () => {
  it('横向：左右循环、Home/End、roving tabindex 与焦点移动', async () => {
    const wrapper = mount(VtTabs, {
      attachTo: document.body,
      slots: {
        default: () =>
          ['a', 'b', 'c'].map((value, index) =>
            h(VtTab, { key: value, value, text: ['A', 'B', 'C'][index] })
          )
      }
    })
    await nextTick()
    const first = wrapper.findAll('[data-vt-part="tab"]')[0]
    ;(first.element as HTMLElement).focus()
    await first.trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    expect(wrapper.find('[data-state="active"]').text()).toBe('B')
    expect(document.activeElement).toBe(wrapper.findAll('[data-vt-part="tab"]')[1].element)
    expect(wrapper.findAll('[data-vt-part="tab"]')[1].attributes('tabindex')).toBe('0')
    expect(wrapper.findAll('[data-vt-part="tab"]')[0].attributes('tabindex')).toBe('-1')

    await pressKey(wrapper, 'End')
    expect(wrapper.find('[data-state="active"]').text()).toBe('C')
    await pressKey(wrapper, 'ArrowRight')
    expect(wrapper.find('[data-state="active"]').text()).toBe('A')
    await pressKey(wrapper, 'ArrowLeft')
    expect(wrapper.find('[data-state="active"]').text()).toBe('C')
    await pressKey(wrapper, 'Home')
    expect(wrapper.find('[data-state="active"]').text()).toBe('A')
    wrapper.unmount()
  })

  it('纵向：ArrowUp / ArrowDown 循环，aria-orientation=vertical', async () => {
    const wrapper = mountTabs({ direction: 'vertical' })
    expect(wrapper.find('[data-vt-part="tabs"]').attributes('aria-orientation')).toBe('vertical')
    expect(wrapper.find('[data-vt-part="tabs"]').attributes('data-direction')).toBe('vertical')
    await pressKey(wrapper, 'ArrowDown')
    expect(wrapper.find('[data-state="active"]').text()).toBe('Two')
    await pressKey(wrapper, 'ArrowDown')
    expect(wrapper.find('[data-state="active"]').text()).toBe('Three')
    await pressKey(wrapper, 'ArrowDown')
    expect(wrapper.find('[data-state="active"]').text()).toBe('One')
    await pressKey(wrapper, 'ArrowUp')
    expect(wrapper.find('[data-state="active"]').text()).toBe('Three')
  })

  it('跳过禁用项：点击不选中，键盘导航绕过 disabled', async () => {
    const wrapper = mountTabs({}, [
      { value: 'a', text: 'A' },
      { value: 'b', text: 'B', disabled: true },
      { value: 'c', text: 'C' }
    ])
    await nextTick()
    const tabs = wrapper.findAll('[data-vt-part="tab"]')
    expect(tabs[1].attributes('disabled')).toBeDefined()
    expect(tabs[1].attributes('aria-disabled')).toBe('true')
    expect(tabs[1].attributes('data-disabled')).toBe('')
    expect(tabs[1].attributes('tabindex')).toBe('-1')

    const emittedBefore = wrapper.emitted('update:modelValue')?.length ?? 0
    await tabs[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.length ?? 0).toBe(emittedBefore)
    expect(wrapper.find('[data-state="active"]').text()).toBe('A')

    await pressKey(wrapper, 'ArrowRight')
    expect(wrapper.find('[data-state="active"]').text()).toBe('C')
    await pressKey(wrapper, 'ArrowRight')
    expect(wrapper.find('[data-state="active"]').text()).toBe('A')
    await pressKey(wrapper, 'End')
    expect(wrapper.find('[data-state="active"]').text()).toBe('C')
  })

  it('空数据：无标签时渲染空 tablist，键盘事件不抛错', async () => {
    const wrapper = mount(VtTabs, { slots: { default: () => [] } })
    expect(wrapper.find('[data-vt-part="tabs"]').attributes('role')).toBe('tablist')
    expect(wrapper.findAll('[data-vt-part="tab"]')).toHaveLength(0)
    await wrapper.find('[data-vt-part="tabs-content"]').trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('VtTabs 布局与外观属性', () => {
  it('grow / alignTabs / density / height / color / sliderColor / centerActive / showArrows', () => {
    const wrapper = mountTabs({
      grow: true,
      alignTabs: 'end',
      density: 'compact',
      height: 60,
      color: 'warning',
      sliderColor: 'success',
      centerActive: true,
      showArrows: 'always'
    })
    const root = wrapper.find('[data-vt-part="tabs"]')
    expect(root.attributes('data-grow')).toBe('')
    expect(root.attributes('data-align-tabs')).toBe('end')
    expect(root.attributes('data-density')).toBe('compact')
    expect(root.attributes('data-color')).toBe('warning')
    expect(root.attributes('data-slider-color')).toBe('success')
    expect(root.attributes('data-center-active')).toBe('')
    expect(root.attributes('data-show-arrows')).toBe('always')
    expect(root.attributes('style')).toContain('--vt-tabs-height: 60px')
    expect(wrapper.findAll('[data-vt-part="tabs-prev"]')).toHaveLength(1)
    expect(wrapper.findAll('[data-vt-part="tabs-next"]')).toHaveLength(1)
  })

  it('支持 start / title / center 对齐与自定义 CSS 颜色', () => {
    for (const align of ['start', 'title', 'center'] as const) {
      const wrapper = mountTabs({ alignTabs: align })
      expect(wrapper.find('[data-vt-part="tabs"]').attributes('data-align-tabs')).toBe(align)
      wrapper.unmount()
    }
    const custom = mountTabs({ color: '#ff0000', sliderColor: 'rgb(0, 128, 0)' })
    const root = custom.find('[data-vt-part="tabs"]')
    expect(root.attributes('data-color')).toBeUndefined()
    expect(root.attributes('data-slider-color')).toBeUndefined()
    expect(root.attributes('style')).toContain('--vt-tabs-accent-color: #ff0000')
    expect(root.attributes('style')).toContain('--vt-tabs-slider-color: rgb(0, 128, 0)')
  })
})

describe('VtWindow / VtWindowItem', () => {
  it('默认属性与惰性渲染：仅激活项渲染内容，根输出 window 部件钩子', async () => {
    const wrapper = mountWindow()
    await nextTick()
    const root = wrapper.find('[data-vt-part="window"]')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-direction')).toBe('horizontal')
    expect(root.attributes('data-touch')).toBe('true')
    expect(root.attributes('data-transition')).toBe('vt-window-x-transition')

    const items = wrapper.findAll('[data-vt-part="window-item"]')
    expect(items).toHaveLength(3)
    expect(items[0].attributes('data-state')).toBe('active')
    expect(items[1].attributes('data-state')).toBeUndefined()
    expect(items[0].text()).toBe('First panel')
    expect(items[1].text()).toBe('')
    expect(items[2].text()).toBe('')
    expect(items[1].attributes('style')).toContain('display: none')
  })

  it('v-model 切换与 next / prev 暴露方法、连续循环', async () => {
    const wrapper = mountWindow({ modelValue: 'one' })
    const vm = wrapper.vm as unknown as { next: () => void; prev: () => void }

    vm.next()
    await nextTick()
    expect(lastEmitted(wrapper, 'update:modelValue')).toBe('two')
    await wrapper.setProps({ modelValue: 'two' })
    expect(wrapper.find('[data-state="active"]').text()).toBe('Second panel')

    vm.prev()
    await nextTick()
    expect(lastEmitted(wrapper, 'update:modelValue')).toBe('one')
    await wrapper.setProps({ modelValue: 'one' })
    expect(wrapper.find('[data-state="active"]').text()).toBe('First panel')

    const emittedBeforeBack = wrapper.emitted('update:modelValue')?.length ?? 0
    vm.prev()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.length ?? 0).toBe(emittedBeforeBack)

    await wrapper.setProps({ modelValue: 'three' })
    const emittedBeforeForward = wrapper.emitted('update:modelValue')?.length ?? 0
    vm.next()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.length ?? 0).toBe(emittedBeforeForward)

    await wrapper.setProps({ continuous: true, modelValue: 'three' })
    vm.next()
    await nextTick()
    expect(lastEmitted(wrapper, 'update:modelValue')).toBe('one')
    await wrapper.setProps({ modelValue: 'one' })
    vm.prev()
    await nextTick()
    expect(lastEmitted(wrapper, 'update:modelValue')).toBe('three')
  })

  it('eager：首次渲染后保留内容，非激活 display:none；窗口级 eager 影响全部项', async () => {
    const itemEager = mountWindow({ modelValue: 'one', transition: false }, [
      { value: 'one', text: 'One content' },
      { value: 'two', text: 'Two content', eager: true },
      { value: 'three', text: 'Three content' }
    ])
    const items = itemEager.findAll('[data-vt-part="window-item"]')
    expect(items[1].text()).toBe('Two content')
    expect(items[1].attributes('style')).toContain('display: none')
    expect(items[2].text()).toBe('')
    await itemEager.setProps({ modelValue: 'two' })
    await nextTick()
    expect(itemEager.findAll('[data-vt-part="window-item"]')[0].text()).toBe('')
    expect(itemEager.findAll('[data-vt-part="window-item"]')[1].text()).toBe('Two content')

    const windowEager = mountWindow({ modelValue: 'one', eager: true })
    expect(windowEager.findAll('[data-vt-part="window-item"]').map((item) => item.text())).toEqual([
      'First panel',
      'Second panel',
      'Third panel'
    ])
    expect(windowEager.findAll('[data-vt-part="window-item"]')[2].attributes('style')).toContain(
      'display: none'
    )
  })

  it('过渡名映射：方向 / reverse / 自定义 Vuetify 名 / transition=false', () => {
    const vertical = mountWindow({ modelValue: 'one', direction: 'vertical' })
    expect(vertical.find('[data-vt-part="window"]').attributes('data-direction')).toBe('vertical')
    expect(vertical.find('[data-vt-part="window"]').attributes('data-transition')).toBe(
      'vt-window-y-transition'
    )
    const reversed = mountWindow({ modelValue: 'one', reverse: true })
    expect(reversed.find('[data-vt-part="window"]').attributes('data-transition')).toBe(
      'vt-window-x-reverse-transition'
    )
    const verticalReverse = mountWindow({
      modelValue: 'one',
      direction: 'vertical',
      reverse: true
    })
    expect(verticalReverse.find('[data-vt-part="window"]').attributes('data-transition')).toBe(
      'vt-window-y-reverse-transition'
    )
    const custom = mountWindow({ modelValue: 'one', transition: 'v-fade-transition' })
    expect(custom.find('[data-vt-part="window"]').attributes('data-transition')).toBe(
      'vt-fade-transition'
    )
    const mapped = mountWindow({ modelValue: 'one', transition: 'v-window-x-transition' })
    expect(mapped.find('[data-vt-part="window"]').attributes('data-transition')).toBe(
      'vt-window-x-transition'
    )
    const disabled = mountWindow({ modelValue: 'one', transition: false })
    expect(disabled.find('[data-vt-part="window"]').attributes('data-transition')).toBe('none')

    expect(toSkinTransition('v-window-x-transition')).toBe('vt-window-x-transition')
    expect(toSkinTransition('v-window-y-reverse-transition')).toBe('vt-window-y-reverse-transition')
    expect(toSkinTransition('v-fade-transition')).toBe('vt-fade-transition')
    expect(toSkinTransition('vt-already')).toBe('vt-already')
  })

  it('Transition 收到映射后的 vt-* 过渡名，支持项级覆盖与关闭过渡', () => {
    const TransitionProbe = defineComponent({
      name: 'Transition',
      props: {
        name: { type: String, default: '' },
        css: { type: Boolean, default: true }
      },
      setup(props, { slots }) {
        return () =>
          h(
            'div',
            { 'data-probe-name': props.name, 'data-probe-css': String(props.css) },
            slots.default?.()
          )
      }
    })
    const global = { stubs: { transition: TransitionProbe } }
    const wrapper = mount(VtWindow, {
      props: { modelValue: 'one' },
      global,
      slots: {
        default: () => [
          h(VtWindowItem, { value: 'one' }, { default: () => 'one' }),
          h(
            VtWindowItem,
            { value: 'two', transition: 'v-fade-transition' },
            { default: () => 'two' }
          )
        ]
      }
    })
    const probes = wrapper.findAll('[data-probe-name]')
    expect(probes[0].attributes('data-probe-name')).toBe('vt-window-x-transition')
    expect(probes[0].attributes('data-probe-css')).toBe('true')
    expect(probes[1].attributes('data-probe-name')).toBe('vt-fade-transition')

    const reverseWrapper = mount(VtWindow, {
      props: { modelValue: 'one', reverse: true },
      global,
      slots: { default: () => [h(VtWindowItem, { value: 'one' }, { default: () => 'one' })] }
    })
    expect(reverseWrapper.find('[data-probe-name]').attributes('data-probe-name')).toBe(
      'vt-window-x-reverse-transition'
    )

    const disabledWrapper = mount(VtWindow, {
      props: { modelValue: 'one', transition: false },
      global,
      slots: { default: () => [h(VtWindowItem, { value: 'one' }, { default: () => 'one' })] }
    })
    expect(disabledWrapper.find('[data-probe-name]').attributes('data-probe-name')).toBe('')
    expect(disabledWrapper.find('[data-probe-name]').attributes('data-probe-css')).toBe('false')
  })

  it('VtWindowItem：selectedClass、attrs 透传 role=tabpanel 与自定义 id', () => {
    const wrapper = mount(VtWindow, {
      props: { modelValue: 'one' },
      attrs: { 'aria-label': '内容窗口' },
      slots: {
        default: () => [
          h(
            VtWindowItem,
            {
              value: 'one',
              id: 'panel-one',
              role: 'tabpanel',
              selectedClass: 'is-current',
              'aria-labelledby': 'tab-one'
            },
            { default: () => 'Panel one' }
          ),
          h(VtWindowItem, { value: 'two', role: 'tabpanel' }, { default: () => 'Panel two' })
        ]
      }
    })
    const root = wrapper.find('[data-vt-part="window"]')
    expect(root.attributes('aria-label')).toBe('内容窗口')
    const panel = wrapper.find('#panel-one')
    expect(panel.exists()).toBe(true)
    expect(panel.attributes('role')).toBe('tabpanel')
    expect(panel.attributes('aria-labelledby')).toBe('tab-one')
    expect(panel.classes()).toContain('is-current')
    expect(wrapper.findAll('[role="tabpanel"]')).toHaveLength(2)
  })

  it('touch=false 禁用滑动；启用时按方向滑动 next / prev', async () => {
    const disabled = mountWindow({ modelValue: 'one', touch: false })
    expect(disabled.find('[data-vt-part="window"]').attributes('data-touch')).toBe('false')
    swipe(disabled, 200, 50, 50, 50)
    await nextTick()
    expect(disabled.emitted('update:modelValue')).toBeUndefined()

    const horizontal = mountWindow({ modelValue: 'one' })
    swipe(horizontal, 200, 50, 50, 50)
    await nextTick()
    expect(lastEmitted(horizontal, 'update:modelValue')).toBe('two')

    await horizontal.setProps({ modelValue: 'two' })
    swipe(horizontal, 50, 50, 200, 50)
    await nextTick()
    expect(lastEmitted(horizontal, 'update:modelValue')).toBe('one')

    // 位移不足阈值不触发
    swipe(horizontal, 100, 50, 95, 50)
    await nextTick()
    expect(lastEmitted(horizontal, 'update:modelValue')).toBe('one')

    const vertical = mountWindow({ modelValue: 'one', direction: 'vertical' })
    swipe(vertical, 50, 200, 50, 50)
    await nextTick()
    expect(lastEmitted(vertical, 'update:modelValue')).toBe('two')
    await vertical.setProps({ modelValue: 'two' })
    swipe(vertical, 50, 50, 50, 200)
    await nextTick()
    expect(lastEmitted(vertical, 'update:modelValue')).toBe('one')
  })

  it('空窗口：无 item 时 next / prev 不派发事件', async () => {
    const wrapper = mountWindow({ modelValue: 'one' }, [])
    const vm = wrapper.vm as unknown as { next: () => void; prev: () => void }
    vm.next()
    vm.prev()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.findAll('[data-vt-part="window-item"]')).toHaveLength(0)
  })
})

describe('VtTabs + VtWindow 组合与无障碍 / SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('VtTabs 与 VtWindow 共享 v-model，面板 role=tabpanel 通过 axe 检查', async () => {
    const Demo = defineComponent({
      setup() {
        const active = ref<string | number>('one')
        return () =>
          h('div', [
            h(
              VtTabs,
              {
                modelValue: active.value,
                'onUpdate:modelValue': (value: string | number) => (active.value = value)
              },
              {
                default: () =>
                  ['one', 'two', 'three'].map((value, index) =>
                    h(VtTab, {
                      key: value,
                      value,
                      id: `tab-${value}`,
                      'aria-controls': `panel-${value}`,
                      text: ['First', 'Second', 'Third'][index],
                      disabled: value === 'three'
                    })
                  )
              }
            ),
            h(
              VtWindow,
              {
                modelValue: active.value,
                'onUpdate:modelValue': (value: string | number) => (active.value = value)
              },
              {
                default: () =>
                  ['one', 'two', 'three'].map((value, index) =>
                    h(
                      VtWindowItem,
                      {
                        key: value,
                        value,
                        id: `panel-${value}`,
                        role: 'tabpanel',
                        'aria-labelledby': `tab-${value}`
                      },
                      { default: () => `Panel ${value}` }
                    )
                  )
              }
            )
          ])
      }
    })
    const wrapper = mount(Demo, { attachTo: document.body })
    await nextTick()
    const tabs = wrapper.findAll('[data-vt-part="tab"]')
    expect(tabs).toHaveLength(3)
    expect(tabs[0].attributes('aria-controls')).toBe(
      wrapper.find('[role="tabpanel"]').attributes('id')
    )
    expect(wrapper.find('[role="tabpanel"]').text()).toBe('Panel one')

    await tabs[1].trigger('click')
    await nextTick()
    expect(tabs[1].attributes('aria-selected')).toBe('true')
    expect(wrapper.findAll('[role="tabpanel"]')[1].attributes('data-state')).toBe('active')
    expect(wrapper.findAll('[role="tabpanel"]')[1].text()).toBe('Panel two')

    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('VtTab 的 aria-controls 在 VtWindow 嵌套于 VtTabs 时自动关联面板 id', async () => {
    const wrapper = mount(VtTabs, {
      attachTo: document.body,
      slots: {
        default: () => [
          h(VtTab, { value: 'one', text: 'One' }),
          h(VtTab, { value: 'two', text: 'Two' }),
          h(
            VtWindow,
            { modelValue: 'one' },
            {
              default: () =>
                ['one', 'two'].map((value) =>
                  h(VtWindowItem, { key: value, value, role: 'tabpanel' }, { default: () => value })
                )
            }
          )
        ]
      }
    })
    await nextTick()
    const tabs = wrapper.findAll('[data-vt-part="tab"]')
    const panels = wrapper.findAll('[role="tabpanel"]')
    expect(tabs[0].attributes('aria-controls')).toBe(panels[0].attributes('id'))
    expect(tabs[1].attributes('aria-controls')).toBe(panels[1].attributes('id'))
    wrapper.unmount()
  })

  it('SSR：renderToString 输出 tablist / tab / window 结构且惰性项不渲染内容', async () => {
    const App = {
      render: () =>
        h('div', [
          h(
            VtTabs,
            { modelValue: 'one', density: 'compact', alignTabs: 'center' },
            {
              default: () => [
                h(VtTab, { value: 'one', text: 'One' }),
                h(VtTab, { value: 'two', text: 'Two' }),
                h(VtTab, { value: 'three', text: 'Three', disabled: true })
              ]
            }
          ),
          h(
            VtWindow,
            { modelValue: 'one', direction: 'vertical' },
            {
              default: () => [
                h(
                  VtWindowItem,
                  { value: 'one', role: 'tabpanel' },
                  { default: () => 'Visible SSR panel' }
                ),
                h(
                  VtWindowItem,
                  { value: 'two', role: 'tabpanel' },
                  { default: () => 'Lazy SSR panel' }
                ),
                h(
                  VtWindowItem,
                  { value: 'three', eager: true, role: 'tabpanel' },
                  { default: () => 'Eager SSR panel' }
                )
              ]
            }
          )
        ])
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('data-vt-part="tabs"')
    expect(html).toContain('role="tablist"')
    expect(html).toContain('aria-orientation="horizontal"')
    expect(html).toContain('data-density="compact"')
    expect(html).toContain('data-align-tabs="center"')
    expect(html).toContain('role="tab"')
    expect(html).toContain('data-vt-part="tabs-slider"')
    expect(html).toContain('data-vt-part="window"')
    expect(html).toContain('data-transition="vt-window-y-transition"')
    expect(html).toContain('Visible SSR panel')
    expect(html).not.toContain('Lazy SSR panel')
    expect(html).toContain('Eager SSR panel')
    expect(html).toContain('role="tabpanel"')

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

  it('VtWindowItem 在 VtWindow 外使用会给出明确错误', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => mount(VtWindowItem, { props: { value: 'x' } })).toThrow(
      '[vuetique] VtWindowItem 必须在 VtWindow 内部使用'
    )
    warn.mockRestore()
  })
})
