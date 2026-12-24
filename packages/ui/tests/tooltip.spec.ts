import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, type VNodeChild } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtConfigProvider } from '@vuetique/core'
import { VtBtn, VtIcon, VtTooltip, type TooltipLocation } from '../src'

const axeRules = { rules: { region: { enabled: false } } }

interface TriggerScope {
  props: Record<string, unknown>
  isActive: boolean
}

function mountSlotTooltip(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {}
) {
  return mount(
    defineComponent({
      setup() {
        return () =>
          h(VtTooltip, props, {
            activator: ({ props: triggerProps, isActive }: TriggerScope) =>
              h(
                'button',
                { class: 'slot-trigger', type: 'button', ...triggerProps },
                isActive ? 'active' : 'trigger'
              ),
            default: () => '提示内容',
            ...slots
          })
      }
    }),
    { attachTo: document.body }
  )
}

function getTooltip(): HTMLElement | null {
  return document.body.querySelector('.vt-tooltip')
}

function mockRect(el: Element, rect: Partial<DOMRect>) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
    toJSON: () => ({}),
    ...rect
  } as DOMRect)
}

describe('VtTooltip（默认皮肤）', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('默认 hover 触发、location 默认 top：role / id / data-* 与 aria-describedby 关联完整', async () => {
    const wrapper = mountSlotTooltip()
    const trigger = wrapper.find('.slot-trigger')

    expect(trigger.text()).toBe('trigger')
    expect(trigger.attributes('aria-describedby')).toBeUndefined()
    expect(getTooltip()).toBeNull()

    await trigger.trigger('mouseenter')
    await nextTick()

    const tooltip = getTooltip()
    expect(tooltip).not.toBeNull()
    expect(tooltip!.getAttribute('role')).toBe('tooltip')
    expect(tooltip!.getAttribute('data-vt-part')).toBe('tooltip')
    expect(tooltip!.getAttribute('data-state')).toBe('open')
    expect(tooltip!.getAttribute('data-side')).toBe('top')
    expect(tooltip!.getAttribute('data-align')).toBe('center')
    expect(tooltip!.textContent).toBe('提示内容')
    expect(tooltip!.style.position).toBe('absolute')
    expect(tooltip!.style.transform).toBe('')
    expect(trigger.attributes('aria-describedby')).toBe(tooltip!.id)
    expect(trigger.text()).toBe('active')

    await trigger.trigger('mouseleave')
    await nextTick()
    expect(getTooltip()).toBeNull()
    expect(trigger.attributes('aria-describedby')).toBeUndefined()
    expect(document.body.querySelector('.vt-tooltip-anchor')).toBeNull()
    wrapper.unmount()
  })

  it('location 支持 Vuetify 方向词汇（top / bottom / start / end 及带对齐的组合）', async () => {
    const cases: Array<[TooltipLocation, string, string]> = [
      ['top', 'top', 'center'],
      ['bottom', 'bottom', 'center'],
      ['start', 'left', 'center'],
      ['end', 'right', 'center'],
      ['top start', 'top', 'start'],
      ['bottom end', 'bottom', 'end'],
      ['start top', 'left', 'start']
    ]

    for (const [location, side, align] of cases) {
      const wrapper = mountSlotTooltip({ location })
      const trigger = wrapper.find('.slot-trigger')
      const triggerElm = trigger.element as HTMLElement
      mockRect(triggerElm, {
        x: 400,
        y: 300,
        left: 400,
        top: 300,
        right: 500,
        bottom: 340,
        width: 100,
        height: 40
      })

      await trigger.trigger('mouseenter')
      await nextTick()
      await vi.waitFor(() => {
        const tooltip = getTooltip()
        expect(tooltip).not.toBeNull()
        expect(tooltip!.getAttribute('data-side')).toBe(side)
        expect(tooltip!.getAttribute('data-align')).toBe(align)
      })
      wrapper.unmount()
    }
  })

  it('RTL：start / end 方向互换', async () => {
    const rtl = mount(
      defineComponent({
        setup() {
          return () =>
            h(VtConfigProvider, { dir: 'rtl' }, () =>
              h(
                VtTooltip,
                { modelValue: true, location: 'start' },
                {
                  activator: ({ props }: TriggerScope) =>
                    h('button', { class: 'slot-trigger', ...props }, 'trigger'),
                  default: () => '提示'
                }
              )
            )
        }
      }),
      { attachTo: document.body }
    )
    await nextTick()
    await vi.waitFor(() => {
      expect(getTooltip()!.getAttribute('data-side')).toBe('right')
    })
    rtl.unmount()
  })

  it('open-delay：悬停后延迟展开，移出会取消等待中的展开', async () => {
    vi.useFakeTimers()
    const wrapper = mountSlotTooltip({ openDelay: 500 })
    const trigger = wrapper.find('.slot-trigger')

    await trigger.trigger('mouseenter')
    expect(getTooltip()).toBeNull()
    vi.advanceTimersByTime(499)
    await nextTick()
    expect(getTooltip()).toBeNull()
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(getTooltip()).not.toBeNull()

    await trigger.trigger('mouseleave')
    await nextTick()
    expect(getTooltip()).toBeNull()

    await trigger.trigger('mouseenter')
    await trigger.trigger('mouseleave')
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(getTooltip()).toBeNull()
    wrapper.unmount()
  })

  it('focus / blur 触发：focus 展开，blur 关闭', async () => {
    const wrapper = mountSlotTooltip()
    const trigger = wrapper.find('.slot-trigger')
    ;(trigger.element as HTMLElement).focus()
    await trigger.trigger('focus')
    await nextTick()
    expect(getTooltip()).not.toBeNull()

    await trigger.trigger('blur')
    await nextTick()
    expect(getTooltip()).toBeNull()
    wrapper.unmount()
  })

  it('open-on-click（配合 :open-on-hover="false"）：点击切换，外点 / Escape 关闭', async () => {
    const wrapper = mountSlotTooltip({ openOnHover: false, openOnClick: true })
    const trigger = wrapper.find('.slot-trigger')

    await trigger.trigger('mouseenter')
    expect(getTooltip()).toBeNull()

    await trigger.trigger('click')
    await nextTick()
    expect(getTooltip()).not.toBeNull()

    await trigger.trigger('click')
    await nextTick()
    expect(getTooltip()).toBeNull()

    await trigger.trigger('click')
    await nextTick()
    expect(getTooltip()).not.toBeNull()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(getTooltip()).toBeNull()
    wrapper.unmount()
  })

  it('open-on-focus 显式开启，配合 :open-on-hover="false" 仅焦点触发', async () => {
    const wrapper = mountSlotTooltip({ openOnHover: false, openOnFocus: true })
    const trigger = wrapper.find('.slot-trigger')

    await trigger.trigger('mouseenter')
    await nextTick()
    expect(getTooltip()).toBeNull()

    ;(trigger.element as HTMLElement).focus()
    await trigger.trigger('focus')
    await nextTick()
    expect(getTooltip()).not.toBeNull()
    wrapper.unmount()
  })

  it('v-model 受控：modelValue=true 直接展示，交互通过 update:modelValue 通知', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountSlotTooltip({ modelValue: true, 'onUpdate:modelValue': onUpdate })
    await nextTick()
    expect(getTooltip()).not.toBeNull()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith(false)
    // 受控：外部未改 prop 前保持展开
    expect(getTooltip()).not.toBeNull()
    wrapper.unmount()
  })

  it('activator="parent"：绑定到父元素（跳过 VtBtn 内部 data-no-activator 包裹层）', async () => {
    document.body.innerHTML = ''
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              VtBtn,
              { class: 'parent-btn' },
              {
                default: () => [
                  h(VtIcon, { icon: 'tabler-trash' }),
                  h(VtTooltip, { activator: 'parent', location: 'top' }, { default: () => '删除' })
                ]
              }
            )
        }
      }),
      { attachTo: document.body }
    )
    const button = wrapper.find('.parent-btn')
    const buttonEl = button.element as HTMLElement
    expect(buttonEl.getAttribute('aria-describedby')).toBeNull()
    // 工具提示本体不渲染在按钮里
    expect(button.find('.vt-tooltip').exists()).toBe(false)
    expect(button.find('.vt-tooltip-anchor').exists()).toBe(true)

    await button.trigger('mouseenter')
    await nextTick()
    const tooltip = getTooltip()
    expect(tooltip).not.toBeNull()
    expect(tooltip!.textContent).toBe('删除')
    expect(buttonEl.getAttribute('aria-describedby')).toBe(tooltip!.id)

    await button.trigger('mouseleave')
    await nextTick()
    expect(getTooltip()).toBeNull()
    expect(buttonEl.getAttribute('aria-describedby')).toBeNull()
    wrapper.unmount()
  })

  it('activator="parent" 保留父元素原有的 aria-describedby，关闭后还原', async () => {
    document.body.innerHTML = ''
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h('div', { class: 'host', 'aria-describedby': 'hint' }, [
              h(VtTooltip, { activator: 'parent' }, { default: () => '说明' })
            ])
        }
      }),
      { attachTo: document.body }
    )
    const host = wrapper.find('.host')
    expect(host.attributes('aria-describedby')).toBe('hint')

    await host.trigger('mouseenter')
    await nextTick()
    expect(host.attributes('aria-describedby')).toBe(getTooltip()!.id)

    await host.trigger('mouseleave')
    await nextTick()
    expect(host.attributes('aria-describedby')).toBe('hint')
    wrapper.unmount()
  })

  it('activator 传 CSS 选择器：绑定到匹配的元素', async () => {
    document.body.innerHTML = ''
    const target = document.createElement('button')
    target.id = 'external-target'
    target.textContent = '外部目标'
    document.body.appendChild(target)

    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h('div', [
              h(VtTooltip, { activator: '#external-target' }, { default: () => '外部提示' })
            ])
        }
      }),
      { attachTo: document.body }
    )
    target.dispatchEvent(new Event('mouseenter'))
    await nextTick()
    expect(getTooltip()).not.toBeNull()
    expect(target.getAttribute('aria-describedby')).toBe(getTooltip()!.id)
    wrapper.unmount()
    expect(target.getAttribute('aria-describedby')).toBeNull()
  })

  it('text 属性与 content / 默认插槽：插槽优先于 text，content 插槽优先于默认插槽', async () => {
    const textOnly = mountSlotTooltip({ text: '来自 text' }, { default: undefined })
    await textOnly.find('.slot-trigger').trigger('mouseenter')
    await nextTick()
    expect(getTooltip()!.textContent).toBe('来自 text')
    textOnly.unmount()

    const contentSlot = mountSlotTooltip(
      { text: '来自 text' },
      { content: () => '来自 content 插槽' }
    )
    await contentSlot.find('.slot-trigger').trigger('mouseenter')
    await nextTick()
    expect(getTooltip()!.textContent).toBe('来自 content 插槽')
    contentSlot.unmount()
  })

  it('scroll-strategy="close"：页面滚动时关闭提示', async () => {
    const wrapper = mountSlotTooltip({ scrollStrategy: 'close' })
    const trigger = wrapper.find('.slot-trigger')
    await trigger.trigger('mouseenter')
    await nextTick()
    expect(getTooltip()).not.toBeNull()

    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(getTooltip()).toBeNull()
    wrapper.unmount()
  })

  it('transition：支持 Vuetify 过渡名与关闭过渡，未知名称回退 fade', async () => {
    for (const transition of [
      'fade-transition',
      'scale-transition',
      'scroll-x-transition',
      'scroll-y-transition',
      false
    ] as const) {
      const wrapper = mountSlotTooltip({ transition })
      const trigger = wrapper.find('.slot-trigger')
      await trigger.trigger('mouseenter')
      await nextTick()
      expect(getTooltip()).not.toBeNull()
      await trigger.trigger('mouseleave')
      await nextTick()
      expect(getTooltip()).toBeNull()
      wrapper.unmount()
    }
  })

  it('class 透传到提示本体，不落到隐藏锚点', async () => {
    const wrapper = mountSlotTooltip({ class: 'custom-tooltip' })
    const trigger = wrapper.find('.slot-trigger')
    await trigger.trigger('mouseenter')
    await nextTick()
    const tooltip = getTooltip()!
    expect(tooltip.classList.contains('vt-tooltip')).toBe(true)
    expect(tooltip.classList.contains('custom-tooltip')).toBe(true)
    wrapper.unmount()
  })
})

describe('VtTooltip 无障碍与 SSR', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('展开状态下通过 axe 检查（触发器 + role=tooltip）', async () => {
    const wrapper = mountSlotTooltip()
    await wrapper.find('.slot-trigger').trigger('mouseenter')
    await nextTick()
    expect(getTooltip()).not.toBeNull()
    expect(await axe(document.body, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR → hydration 无 warning / mismatch（默认关闭）', async () => {
    const App = {
      render: (): VNodeChild =>
        h(
          VtBtn,
          { class: 'ssr-btn' },
          {
            default: () => [h(VtTooltip, { activator: 'parent' }, { default: () => '提示' })]
          }
        )
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-tooltip-anchor')
    expect(html).not.toContain('role="tooltip"')

    const container = document.createElement('div')
    container.id = 'app'
    container.innerHTML = html
    document.body.appendChild(container)

    const warns: string[] = []
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const app = createSSRApp(App)
    app.config.warnHandler = (msg) => {
      warns.push(msg)
    }
    app.mount(container)
    await nextTick()
    app.unmount()
    container.remove()
    expect(warns).toEqual([])
    expect(errorSpy).not.toHaveBeenCalled()
  })
})
