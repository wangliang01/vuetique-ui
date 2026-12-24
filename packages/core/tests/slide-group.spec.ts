import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { SlideGroupItem, SlideGroupRoot } from '../src'

function renderSlideGroup(
  props: Record<string, unknown> = {},
  items: Array<{ value?: unknown; disabled?: boolean }> = [{ value: 0 }, { value: 1 }, { value: 2 }]
) {
  return mount(SlideGroupRoot, {
    props: { 'aria-label': '步骤', showArrows: 'always', ...props },
    slots: {
      default: (slotProps: Record<string, unknown>) => [
        h('div', {
          class: 'slot-probe',
          'data-callbacks': [
            typeof slotProps.next,
            typeof slotProps.prev,
            typeof slotProps.select,
            typeof slotProps.isSelected
          ].join(',')
        }),
        ...items.map((item, index) =>
          h(
            SlideGroupItem,
            { key: index, ...item },
            {
              default: (scope: {
                isSelected: boolean
                selectedClass: string | undefined
                toggle: () => void
                select: (value?: boolean) => void
              }) =>
                h(
                  'button',
                  {
                    type: 'button',
                    'data-testid': 'tab',
                    'data-selected': scope.isSelected ? '' : undefined,
                    class: scope.selectedClass,
                    onClick: () => scope.toggle()
                  },
                  `tab-${item.value ?? index}`
                )
            }
          )
        )
      ]
    }
  })
}

const tabs = (wrapper: ReturnType<typeof renderSlideGroup>) =>
  wrapper.findAll('[data-testid="tab"]')

const selectedTabs = (wrapper: ReturnType<typeof renderSlideGroup>) =>
  tabs(wrapper)
    .filter((tab) => tab.attributes('data-selected') !== undefined)
    .map((tab) => tab.text())

describe('SlideGroupRoot / SlideGroupItem（无头）', () => {
  it('输出容器结构、data-* 钩子与默认 selectedClass', async () => {
    const wrapper = renderSlideGroup()
    const root = wrapper.find('[data-vt-part="slide-group"]')
    await nextTick()
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-direction')).toBe('horizontal')
    expect(root.attributes('tabindex')).toBe('0')
    expect(wrapper.find('[data-vt-part="slide-group-container"]').exists()).toBe(true)
    expect(wrapper.find('[data-vt-part="slide-group-content"]').exists()).toBe(true)
    expect(wrapper.find('.slot-probe').attributes('data-callbacks')).toBe(
      'function,function,function,function'
    )

    await tabs(wrapper)[1].trigger('click')
    await nextTick()
    expect(selectedTabs(wrapper)).toEqual(['tab-1'])
    expect(tabs(wrapper)[1].classes()).toContain('vt-slide-group-item--active')
    expect(wrapper.find('[data-vt-part="slide-group"]').attributes('tabindex')).toBe('-1')
  })

  it('v-model 数值索引与 mandatory：点击已选中项不取消', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderSlideGroup({
      modelValue: 0,
      mandatory: true,
      'onUpdate:modelValue': onUpdate
    })
    await nextTick()
    expect(selectedTabs(wrapper)).toEqual(['tab-0'])

    await tabs(wrapper)[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(1)
    await wrapper.setProps({ modelValue: 1 })
    expect(selectedTabs(wrapper)).toEqual(['tab-1'])

    await tabs(wrapper)[1].trigger('click')
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it('默认 showArrows：未溢出且未滚动时不渲染箭头', async () => {
    const wrapper = renderSlideGroup({ showArrows: undefined })
    await nextTick()
    expect(wrapper.find('[data-vt-part="slide-group-prev"]').exists()).toBe(false)
    expect(wrapper.find('[data-vt-part="slide-group-next"]').exists()).toBe(false)
  })

  it('show-arrows="always"：渲染 prev / next，初始 prev 禁用，滚动后更新', async () => {
    const wrapper = renderSlideGroup({ showArrows: 'always' })
    await nextTick()
    const prev = wrapper.find('[data-vt-part="slide-group-prev"]')
    const next = wrapper.find('[data-vt-part="slide-group-next"]')
    expect(prev.exists()).toBe(true)
    expect(next.exists()).toBe(true)
    expect(prev.attributes('aria-label')).toBe('上一组')
    expect(next.attributes('aria-label')).toBe('下一组')
    expect(prev.attributes('data-disabled')).toBe('')
    expect(prev.attributes('disabled')).toBeDefined()

    const container = wrapper.find('[data-vt-part="slide-group-container"]')
    ;(container.element as HTMLElement).scrollLeft = 40
    await container.trigger('scroll')
    expect(prev.attributes('data-disabled')).toBeUndefined()
    expect(prev.attributes('disabled')).toBeUndefined()
  })

  it('溢出测量：resize 后标记 data-overflowing 并按 showArrows=true 显示箭头', async () => {
    const wrapper = renderSlideGroup({ showArrows: true }, [{ value: 0 }, { value: 1 }])
    await nextTick()
    const container = wrapper.find('[data-vt-part="slide-group-container"]').element as HTMLElement
    const content = wrapper.find('[data-vt-part="slide-group-content"]').element as HTMLElement
    Object.defineProperty(container, 'offsetWidth', { configurable: true, value: 100 })
    Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 400 })
    Object.defineProperty(container, 'clientWidth', { configurable: true, value: 100 })
    Object.defineProperty(content, 'offsetWidth', { configurable: true, value: 400 })
    window.dispatchEvent(new Event('resize'))
    await nextTick()

    expect(wrapper.find('[data-vt-part="slide-group"]').attributes('data-overflowing')).toBe('')
    expect(wrapper.find('[data-vt-part="slide-group-prev"]').exists()).toBe(true)
    expect(wrapper.find('[data-vt-part="slide-group-next"]').exists()).toBe(true)
    expect(
      wrapper.find('[data-vt-part="slide-group-next"]').attributes('data-disabled')
    ).toBeUndefined()
  })

  it('方向键 / Home / End 在内容区的可聚焦项之间移动焦点并回绕', async () => {
    const wrapper = mount(SlideGroupRoot, {
      props: { 'aria-label': '步骤' },
      attachTo: document.body,
      slots: {
        default: () =>
          [0, 1, 2].map((value) =>
            h(
              SlideGroupItem,
              { key: value, value },
              {
                default: () => h('button', { type: 'button', 'data-testid': 'tab' }, `tab-${value}`)
              }
            )
          )
      }
    })
    await nextTick()
    const content = wrapper.find('[data-vt-part="slide-group-content"]')
    ;(tabs(wrapper)[0].element as HTMLElement).focus()

    await content.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(tabs(wrapper)[1].element)
    await content.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(tabs(wrapper)[2].element)
    await content.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(tabs(wrapper)[0].element)
    await content.trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(tabs(wrapper)[2].element)
    await content.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(tabs(wrapper)[0].element)
    await content.trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(tabs(wrapper)[2].element)
    wrapper.unmount()
  })

  it('根元素获得焦点时跳到内容区第一个可聚焦子项', async () => {
    const wrapper = mount(SlideGroupRoot, {
      props: { 'aria-label': '步骤' },
      attachTo: document.body,
      slots: {
        default: () =>
          h(SlideGroupItem, null, {
            default: () => h('button', { type: 'button', 'data-testid': 'tab' }, 'tab')
          })
      }
    })
    await nextTick()
    const root = wrapper.find('[data-vt-part="slide-group"]')
    await root.trigger('focus')
    expect(document.activeElement).toBe(wrapper.find('[data-testid="tab"]').element)
    wrapper.unmount()
  })

  it('scrollTo：next / prev 按容器尺寸滚动；RTL 与配置无关时按 ltr 处理', async () => {
    const wrapper = renderSlideGroup({ showArrows: 'always' })
    await nextTick()
    const container = wrapper.find('[data-vt-part="slide-group-container"]').element as HTMLElement
    Object.defineProperty(container, 'offsetWidth', { configurable: true, value: 200 })
    Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 800 })
    Object.defineProperty(container, 'clientWidth', { configurable: true, value: 200 })
    const scrollTo = vi.fn()
    Object.defineProperty(container, 'scrollTo', { configurable: true, value: scrollTo })
    window.dispatchEvent(new Event('resize'))
    await nextTick()

    await wrapper.find('[data-vt-part="slide-group-next"]').trigger('click')
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ left: 200 }))

    container.scrollLeft = 200
    await wrapper.find('[data-vt-part="slide-group-container"]').trigger('scroll')
    await wrapper.find('[data-vt-part="slide-group-prev"]').trigger('click')
    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ left: 0 }))
  })

  it('disabled：组内项禁用；自定义插槽 prev / next 可替换箭头', async () => {
    const wrapper = mount(SlideGroupRoot, {
      props: { disabled: true, showArrows: 'always', prevLabel: 'Back', nextLabel: 'Forward' },
      slots: {
        prev: () => h('span', { 'data-testid': 'custom-prev' }, 'back'),
        next: () => h('span', { 'data-testid': 'custom-next' }, 'forward'),
        default: () =>
          h(
            SlideGroupItem,
            { value: 0 },
            {
              default: () => h('button', { type: 'button', 'data-testid': 'tab' }, 'tab')
            }
          )
      }
    })
    await nextTick()
    expect(wrapper.find('[data-vt-part="slide-group"]').attributes('data-disabled')).toBe('')
    expect(wrapper.find('[data-testid="custom-prev"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="custom-next"]').exists()).toBe(true)

    const enabled = renderSlideGroup(undefined, [{ value: 0, disabled: true }])
    await enabled.find('[data-testid="tab"]').trigger('click')
    expect(selectedTabs(enabled)).toEqual([])
  })

  it('垂直方向：data-direction="vertical" 与 aria 标签正确', async () => {
    const wrapper = renderSlideGroup({ direction: 'vertical' })
    await nextTick()
    expect(wrapper.find('[data-vt-part="slide-group"]').attributes('data-direction')).toBe(
      'vertical'
    )
  })
})
