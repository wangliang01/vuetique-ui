import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { SwitchRoot, SwitchThumb } from '../src'

function renderSwitch(props: Record<string, unknown> = {}) {
  return mount(SwitchRoot, {
    props,
    slots: { default: () => h(SwitchThumb, { class: 'thumb' }) }
  })
}

/** SwitchRoot 是多根组件（button + 隐藏 input），统一从 data-vt-part 找真正的根按钮 */
function rootOf(wrapper: VueWrapper) {
  return wrapper.find('[data-vt-part="switch-root"]')
}

describe('SwitchRoot（无头）', () => {
  it('输出 WAI-ARIA 与 data-* 钩子', () => {
    const wrapper = renderSwitch()
    const root = rootOf(wrapper)
    expect(root.element.tagName).toBe('BUTTON')
    expect(root.attributes('role')).toBe('switch')
    expect(root.attributes('aria-checked')).toBe('false')
    expect(root.attributes('data-state')).toBe('unchecked')

    const thumb = wrapper.find('[data-vt-part="switch-thumb"]')
    expect(thumb.attributes('data-state')).toBe('unchecked')
  })

  it('点击切换：非受控模式', async () => {
    const wrapper = renderSwitch({ defaultValue: false })
    await rootOf(wrapper).trigger('click')
    expect(rootOf(wrapper).attributes('aria-checked')).toBe('true')
    expect(rootOf(wrapper).attributes('data-state')).toBe('checked')
    expect(wrapper.find('[data-vt-part="switch-thumb"]').attributes('data-state')).toBe('checked')
  })

  it('受控模式：只 emit，值以 modelValue 为准', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderSwitch({ modelValue: false, 'onUpdate:modelValue': onUpdate })
    await rootOf(wrapper).trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(true)
    expect(rootOf(wrapper).attributes('aria-checked')).toBe('false')
    await wrapper.setProps({ modelValue: true })
    expect(rootOf(wrapper).attributes('aria-checked')).toBe('true')
  })

  it('Space / Enter 切换，并阻止默认行为', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderSwitch({ modelValue: false, 'onUpdate:modelValue': onUpdate })
    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true })
    rootOf(wrapper).element.dispatchEvent(space)
    expect(space.defaultPrevented).toBe(true)
    expect(onUpdate).toHaveBeenLastCalledWith(true)

    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
    rootOf(wrapper).element.dispatchEvent(enter)
    expect(enter.defaultPrevented).toBe(true)
    expect(onUpdate).toHaveBeenLastCalledWith(true)
  })

  it('禁用时不可交互', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderSwitch({
      modelValue: false,
      disabled: true,
      'onUpdate:modelValue': onUpdate
    })
    const root = rootOf(wrapper)
    expect(root.attributes('data-disabled')).toBeDefined()
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.attributes('disabled')).toBeDefined()
    await root.trigger('click')
    root.element.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }))
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('表单集成：传 name 渲染隐藏 checkbox，checked 跟随状态', async () => {
    const wrapper = renderSwitch({ defaultValue: false, name: 'notify', value: 'yes' })
    const input = wrapper.find('input[type="checkbox"]')
    expect(input.exists()).toBe(true)
    expect(input.attributes('name')).toBe('notify')
    expect((input.element as HTMLInputElement).checked).toBe(false)

    await rootOf(wrapper).trigger('click')
    expect((input.element as HTMLInputElement).checked).toBe(true)
    expect((input.element as HTMLInputElement).value).toBe('yes')
  })

  it('axe 无障碍检查通过（带可访问名称）', async () => {
    const wrapper = renderSwitch({ 'aria-label': 'Notifications' })
    // 组件是孤立挂载的片段，不含 landmark，关闭 region 规则
    const results = await axe(rootOf(wrapper).element, { rules: { region: { enabled: false } } })
    expect(results).toHaveNoViolations()
  })
})
