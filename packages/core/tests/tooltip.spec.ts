import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { useTooltip, type UseTooltipOptions } from '../src'

function mountTooltip(options: Partial<UseTooltipOptions> = {}, attach = false) {
  const wrapper = mount(
    defineComponent({
      setup() {
        const tip = useTooltip(options)
        return () =>
          h('div', [
            h('button', { class: 'trigger', ...tip.triggerProps.value }, 'trigger'),
            tip.isOpen.value
              ? h(
                  'div',
                  {
                    class: 'content',
                    id: tip.contentId.value,
                    role: 'tooltip',
                    ref: tip.contentEl
                  },
                  'tip content'
                )
              : null
          ])
      }
    }),
    attach ? { attachTo: document.body } : {}
  )
  return wrapper
}

function triggerEl(wrapper: VueWrapper) {
  return wrapper.find('.trigger')
}

function getContent() {
  return document.body.querySelector('.content') as HTMLElement | null
}

describe('useTooltip（无头内核）', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('非受控：hover 展开 / 移出关闭，aria-describedby 只在展开时指向内容', async () => {
    const wrapper = mountTooltip()
    const trigger = triggerEl(wrapper)
    expect(trigger.attributes('aria-describedby')).toBeUndefined()
    expect(wrapper.find('.content').exists()).toBe(false)

    await trigger.trigger('mouseenter')
    const content = wrapper.find('.content')
    expect(content.exists()).toBe(true)
    expect(content.attributes('role')).toBe('tooltip')
    expect(trigger.attributes('aria-describedby')).toBe(content.attributes('id'))

    await trigger.trigger('mouseleave')
    expect(wrapper.find('.content').exists()).toBe(false)
    expect(trigger.attributes('aria-describedby')).toBeUndefined()
    wrapper.unmount()
  })

  it('focus 展开、blur 关闭；focus 仍可见时移出鼠标不关闭', async () => {
    const wrapper = mountTooltip({}, true)
    const trigger = triggerEl(wrapper)
    ;(trigger.element as HTMLElement).focus()
    await trigger.trigger('focus')
    expect(wrapper.find('.content').exists()).toBe(true)

    await trigger.trigger('mouseenter')
    await trigger.trigger('mouseleave')
    expect(wrapper.find('.content').exists()).toBe(true)

    await trigger.trigger('blur')
    expect(wrapper.find('.content').exists()).toBe(false)
    wrapper.unmount()
  })

  it('openDelay / closeDelay：延迟展开与关闭，移出可取消待展开的定时器', async () => {
    vi.useFakeTimers()
    const wrapper = mountTooltip({ openDelay: 300, closeDelay: 100 })
    const trigger = triggerEl(wrapper)

    await trigger.trigger('mouseenter')
    expect(wrapper.find('.content').exists()).toBe(false)
    vi.advanceTimersByTime(299)
    await nextTick()
    expect(wrapper.find('.content').exists()).toBe(false)
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(wrapper.find('.content').exists()).toBe(true)

    await trigger.trigger('mouseleave')
    vi.advanceTimersByTime(99)
    await nextTick()
    expect(wrapper.find('.content').exists()).toBe(true)
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(wrapper.find('.content').exists()).toBe(false)

    // 移出会取消仍在等待的展开定时器
    await trigger.trigger('mouseenter')
    await trigger.trigger('mouseleave')
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(wrapper.find('.content').exists()).toBe(false)
    wrapper.unmount()
  })

  it('openOnHover=false 且 openOnClick=true：点击切换，focus 不展开', async () => {
    const wrapper = mountTooltip({ openOnHover: false, openOnClick: true })
    const trigger = triggerEl(wrapper)
    ;(trigger.element as HTMLElement).focus()
    await trigger.trigger('focus')
    expect(wrapper.find('.content').exists()).toBe(false)

    await trigger.trigger('mouseenter')
    expect(wrapper.find('.content').exists()).toBe(false)

    await trigger.trigger('click')
    expect(wrapper.find('.content').exists()).toBe(true)
    await trigger.trigger('click')
    expect(wrapper.find('.content').exists()).toBe(false)
    wrapper.unmount()
  })

  it('受控：open 决定展开状态，交互只通过 onOpenChange 通知外部', async () => {
    const visible = ref(false)
    const onOpenChange = vi.fn()
    const wrapper = mountTooltip({ open: () => visible.value, onOpenChange })
    const trigger = triggerEl(wrapper)

    await trigger.trigger('mouseenter')
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(wrapper.find('.content').exists()).toBe(false)

    visible.value = true
    await nextTick()
    expect(wrapper.find('.content').exists()).toBe(true)

    await trigger.trigger('mouseleave')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(wrapper.find('.content').exists()).toBe(true)

    visible.value = false
    await nextTick()
    expect(wrapper.find('.content').exists()).toBe(false)
    wrapper.unmount()
  })

  it('Escape 关闭已展开的提示', async () => {
    const wrapper = mountTooltip()
    const trigger = triggerEl(wrapper)
    await trigger.trigger('mouseenter')
    expect(getContent() ?? wrapper.find('.content').element).toBeTruthy()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.find('.content').exists()).toBe(false)
    wrapper.unmount()
  })

  it('bindElement：把事件与 aria-describedby 绑定到外部元素，解绑后还原原属性', async () => {
    const external = document.createElement('div')
    external.setAttribute('aria-describedby', 'existing')
    document.body.appendChild(external)

    let bind: ((el: HTMLElement | null) => void) | undefined
    const Harness = defineComponent({
      setup() {
        const tip = useTooltip()
        bind = tip.bindElement
        return () =>
          h('div', [
            tip.isOpen.value
              ? h('div', { class: 'standalone-content', id: tip.contentId.value }, 'bound tip')
              : null
          ])
      }
    })
    const wrapper = mount(Harness)
    bind?.(external)
    expect(external.getAttribute('aria-describedby')).toBe('existing')

    external.dispatchEvent(new Event('mouseenter'))
    await nextTick()
    expect(wrapper.find('.standalone-content').exists()).toBe(true)
    expect(external.getAttribute('aria-describedby')).not.toBe('existing')

    external.dispatchEvent(new Event('mouseleave'))
    await nextTick()
    expect(wrapper.find('.standalone-content').exists()).toBe(false)
    expect(external.getAttribute('aria-describedby')).toBe('existing')

    bind?.(null)
    expect(external.getAttribute('aria-describedby')).toBe('existing')
    document.body.removeChild(external)
    wrapper.unmount()
  })

  it('placement 选项驱动 data-side / data-align（side 与 align 拆分）', async () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          const tip = useTooltip({ placement: 'left-end' })
          return () =>
            h('div', [
              h('button', { class: 'trigger', ...tip.triggerProps.value }, 'trigger'),
              tip.isOpen.value
                ? h('div', {
                    class: 'content',
                    id: tip.contentId.value,
                    'data-side': tip.side.value,
                    'data-align': tip.align.value
                  })
                : null
            ])
        }
      })
    )
    await triggerEl(wrapper).trigger('mouseenter')
    await nextTick()
    const content = wrapper.find('.content')
    // happy-dom 没有真实布局，Floating UI 可能翻转 side，但 align 保持 end
    expect(['left', 'right']).toContain(content.attributes('data-side'))
    expect(content.attributes('data-align')).toBe('end')
    wrapper.unmount()
  })
})
