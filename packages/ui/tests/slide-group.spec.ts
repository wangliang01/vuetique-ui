import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtSlideGroup, VtSlideGroupItem } from '../src'

function steps(props: Record<string, unknown> = {}) {
  return mount(VtSlideGroup, {
    props: { 'aria-label': '步骤', showArrows: 'always', ...props },
    slots: {
      default: () =>
        [0, 1, 2].map((index) =>
          h(
            VtSlideGroupItem,
            { key: index, value: index },
            {
              default: ({
                isSelected,
                toggle,
                selectedClass
              }: {
                isSelected: boolean
                toggle: () => void
                selectedClass?: string
              }) =>
                h(
                  'button',
                  {
                    type: 'button',
                    'data-testid': 'step',
                    'data-selected': isSelected ? '' : undefined,
                    class: selectedClass,
                    onClick: toggle
                  },
                  `step-${index}`
                )
            }
          )
        )
    }
  })
}

const stepButtons = (wrapper: ReturnType<typeof steps>) => wrapper.findAll('[data-testid="step"]')

describe('VtSlideGroup / VtSlideGroupItem（默认皮肤）', () => {
  it('渲染 slide-group 结构与皮肤箭头（带 VtIcon 与可访问名称）', async () => {
    const wrapper = steps()
    await nextTick()
    const root = wrapper.find('.vt-slide-group')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('slide-group')
    expect(root.attributes('data-direction')).toBe('horizontal')
    expect(wrapper.find('[data-vt-part="slide-group-container"]').exists()).toBe(true)
    expect(wrapper.find('[data-vt-part="slide-group-content"]').exists()).toBe(true)

    const prev = wrapper.find('[data-vt-part="slide-group-prev"]')
    const next = wrapper.find('[data-vt-part="slide-group-next"]')
    expect(prev.exists()).toBe(true)
    expect(next.exists()).toBe(true)
    expect(prev.attributes('aria-label')).toBe('上一组')
    expect(next.attributes('aria-label')).toBe('下一组')
    expect(prev.find('svg').exists()).toBe(true)
    expect(next.find('svg').exists()).toBe(true)
    expect(prev.attributes('disabled')).toBeDefined()
    // happy-dom 无布局尺寸，next 初始也按未溢出处理为禁用；溢出场景在下方单独验证
    expect(next.attributes('disabled')).toBeDefined()

    const buttons = stepButtons(wrapper)
    expect(buttons).toHaveLength(3)
    expect(root.attributes('tabindex')).toBe('0')

    await buttons[0].trigger('click')
    expect(buttons[0].attributes('data-selected')).toBe('')
    expect(buttons[0].classes()).toContain('vt-slide-group-item--active')
    expect(wrapper.find('.vt-slide-group').attributes('tabindex')).toBe('-1')
  })

  it('v-model 数值索引 + mandatory（CRM 概览切换器）', async () => {
    const onUpdate = vi.fn()
    const wrapper = steps({ modelValue: 0, mandatory: true, 'onUpdate:modelValue': onUpdate })
    await nextTick()
    expect(stepButtons(wrapper)[0].attributes('data-selected')).toBe('')

    await stepButtons(wrapper)[2].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(2)
    await wrapper.setProps({ modelValue: 2 })
    expect(stepButtons(wrapper)[2].attributes('data-selected')).toBe('')
    expect(stepButtons(wrapper)[0].attributes('data-selected')).toBeUndefined()

    await stepButtons(wrapper)[2].trigger('click')
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it('最后一个 VSlideGroupItem 不传 value 时以索引兜底（CRM 添加卡片）', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtSlideGroup, {
      props: { 'onUpdate:modelValue': onUpdate, 'aria-label': '报告' },
      slots: {
        default: () => [
          h(
            VtSlideGroupItem,
            { value: 0 },
            {
              default: ({ toggle }: { toggle: () => void }) =>
                h('button', { type: 'button', 'data-testid': 'tab', onClick: toggle }, 'A')
            }
          ),
          h(VtSlideGroupItem, null, {
            default: ({ toggle }: { toggle: () => void }) =>
              h('button', { type: 'button', 'data-testid': 'tab', onClick: toggle }, 'more')
          })
        ]
      }
    })
    await nextTick()
    await wrapper.findAll('[data-testid="tab"]')[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(1)
  })

  it('AppStepper 用法：show-arrows、direction 透传与默认插槽作用域', async () => {
    const wrapper = mount(VtSlideGroup, {
      props: {
        modelValue: 0,
        showArrows: undefined,
        direction: 'vertical',
        'aria-label': '步骤'
      },
      slots: {
        default: (slotProps: Record<string, unknown>) => [
          h('span', {
            class: 'probe',
            'data-scope': [
              typeof slotProps.next,
              typeof slotProps.prev,
              typeof slotProps.select
            ].join(',')
          }),
          h(
            VtSlideGroupItem,
            { value: 0 },
            {
              default: () => h('div', { 'data-testid': 'step' }, '第一步')
            }
          )
        ]
      }
    })
    await nextTick()
    expect(wrapper.find('.vt-slide-group').attributes('data-direction')).toBe('vertical')
    expect(wrapper.find('.probe').attributes('data-scope')).toBe('function,function,function')
    expect(wrapper.find('[data-vt-part="slide-group-prev"]').exists()).toBe(false)
  })

  it('溢出时自动显示箭头并支持滚动按钮', async () => {
    const wrapper = steps({ showArrows: true, modelValue: 0 })
    await nextTick()
    const container = wrapper.find('[data-vt-part="slide-group-container"]').element as HTMLElement
    const content = wrapper.find('[data-vt-part="slide-group-content"]').element as HTMLElement
    Object.defineProperty(container, 'offsetWidth', { configurable: true, value: 200 })
    Object.defineProperty(container, 'scrollWidth', { configurable: true, value: 800 })
    Object.defineProperty(container, 'clientWidth', { configurable: true, value: 200 })
    Object.defineProperty(content, 'offsetWidth', { configurable: true, value: 800 })
    const scrollTo = vi.fn()
    Object.defineProperty(container, 'scrollTo', { configurable: true, value: scrollTo })
    window.dispatchEvent(new Event('resize'))
    await nextTick()

    const root = wrapper.find('.vt-slide-group')
    expect(root.attributes('data-overflowing')).toBe('')
    expect(wrapper.find('[data-vt-part="slide-group-next"]').attributes('disabled')).toBeUndefined()
    await wrapper.find('[data-vt-part="slide-group-next"]').trigger('click')
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ left: 200 }))

    container.scrollLeft = 200
    await wrapper.find('[data-vt-part="slide-group-container"]').trigger('scroll')
    expect(wrapper.find('[data-vt-part="slide-group-prev"]').attributes('disabled')).toBeUndefined()
  })

  it('键盘方向键在步骤按钮间移动焦点', async () => {
    const wrapper = mount(VtSlideGroup, {
      props: { 'aria-label': '步骤' },
      attachTo: document.body,
      slots: {
        default: () =>
          [0, 1, 2].map((index) =>
            h(
              VtSlideGroupItem,
              { key: index, value: index },
              {
                default: ({ toggle }: { toggle: () => void }) =>
                  h(
                    'button',
                    { type: 'button', 'data-testid': 'step', onClick: toggle },
                    `step-${index}`
                  )
              }
            )
          )
      }
    })
    await nextTick()
    const content = wrapper.find('[data-vt-part="slide-group-content"]')
    ;(stepButtons(wrapper)[0].element as HTMLElement).focus()
    await content.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(stepButtons(wrapper)[1].element)
    await content.trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(stepButtons(wrapper)[0].element)
    wrapper.unmount()
  })

  it('disabled：toggle 被阻断；selectedClass 可覆盖', async () => {
    const onUpdate = vi.fn()
    const wrapper = steps({
      disabled: true,
      selectedClass: 'custom-active',
      'onUpdate:modelValue': onUpdate,
      modelValue: 0
    })
    await nextTick()
    expect(wrapper.find('.vt-slide-group').attributes('data-disabled')).toBe('')
    expect(stepButtons(wrapper)[0].classes()).toContain('custom-active')
    await stepButtons(wrapper)[1].trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('通过 axe 无障碍检查', async () => {
    const wrapper = steps()
    await nextTick()
    expect(
      await axe(wrapper.find('.vt-slide-group').element, { rules: { region: { enabled: false } } })
    ).toHaveNoViolations()
  })

  it('SSR：输出 slide-group 结构与子项内容', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(VtSlideGroup, { modelValue: 0, showArrows: true, 'aria-label': '步骤' }, () => [
            h(
              VtSlideGroupItem,
              { value: 0 },
              {
                default: ({ isSelected }: { isSelected: boolean }) =>
                  h('button', { type: 'button', 'data-selected': isSelected ? '' : undefined }, '1')
              }
            )
          ])
      })
    )
    expect(html).toContain('data-vt-part="slide-group"')
    expect(html).toContain('data-vt-part="slide-group-container"')
    expect(html).toContain('data-selected')
  })
})

describe('slide-group.css', () => {
  const css = readFileSync(resolve(process.cwd(), 'packages/ui/src/styles/slide-group.css'), 'utf8')

  it('包含容器、内容区、箭头、垂直方向与禁用钩子', () => {
    expect(css).toContain('.vt-slide-group')
    expect(css).toContain("[data-vt-part='slide-group-container']")
    expect(css).toContain("[data-vt-part='slide-group-content']")
    expect(css).toContain("[data-vt-part='slide-group-prev']")
    expect(css).toContain("[data-vt-part='slide-group-next']")
    expect(css).toContain("[data-direction='vertical']")
    expect(css).toContain('--vt-disabled-opacity')
    expect(css).toContain('--vt-color-focus-ring')
  })
})
