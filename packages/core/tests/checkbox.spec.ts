import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { CheckboxIndicator, CheckboxRoot } from '../src'

function renderCheckbox(props: Record<string, unknown> = {}) {
  return mount(CheckboxRoot, {
    props,
    slots: {
      default: () => h(CheckboxIndicator, { class: 'ind' }, { default: () => '✓' })
    }
  })
}

/** CheckboxRoot 是多根组件（button + 隐藏 input） */
function rootOf(wrapper: VueWrapper) {
  return wrapper.find('[data-vt-part="checkbox"]')
}

describe('CheckboxRoot（无头）', () => {
  it('输出 role="checkbox" / aria-checked / data-state', () => {
    const wrapper = renderCheckbox({ 'aria-label': '同意' })
    const root = rootOf(wrapper)
    expect(root.element.tagName).toBe('BUTTON')
    expect(root.attributes('role')).toBe('checkbox')
    expect(root.attributes('aria-checked')).toBe('false')
    expect(root.attributes('data-state')).toBe('unchecked')
    // 未选中时指示器不渲染
    expect(wrapper.find('[data-vt-part="checkbox-indicator"]').exists()).toBe(false)
  })

  it('点击切换非受控状态；指示器随状态出现 / 消失', async () => {
    const wrapper = renderCheckbox()
    await rootOf(wrapper).trigger('click')
    expect(rootOf(wrapper).attributes('aria-checked')).toBe('true')
    expect(rootOf(wrapper).attributes('data-state')).toBe('checked')
    const indicator = wrapper.find('[data-vt-part="checkbox-indicator"]')
    expect(indicator.exists()).toBe(true)
    expect(indicator.attributes('data-state')).toBe('checked')
    expect(indicator.attributes('aria-hidden')).toBe('true')

    await rootOf(wrapper).trigger('click')
    expect(rootOf(wrapper).attributes('aria-checked')).toBe('false')
    expect(wrapper.find('[data-vt-part="checkbox-indicator"]').exists()).toBe(false)
  })

  it('受控：只 emit，值以 modelValue 为准', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderCheckbox({ modelValue: false, 'onUpdate:modelValue': onUpdate })
    await rootOf(wrapper).trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(true)
    expect(rootOf(wrapper).attributes('aria-checked')).toBe('false')
    await wrapper.setProps({ modelValue: true })
    expect(rootOf(wrapper).attributes('aria-checked')).toBe('true')
  })

  it('半选态：aria-checked="mixed" / data-state="indeterminate"，点击后变为选中', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderCheckbox({
      defaultValue: 'indeterminate',
      'onUpdate:modelValue': onUpdate
    })
    expect(rootOf(wrapper).attributes('aria-checked')).toBe('mixed')
    expect(rootOf(wrapper).attributes('data-state')).toBe('indeterminate')
    const indicator = wrapper.find('[data-vt-part="checkbox-indicator"]')
    expect(indicator.exists()).toBe(true)
    expect(indicator.attributes('data-state')).toBe('indeterminate')

    await rootOf(wrapper).trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(true)
    expect(rootOf(wrapper).attributes('data-state')).toBe('checked')
  })

  it('Space 切换并阻止默认行为（页面滚动）', () => {
    const onUpdate = vi.fn()
    const wrapper = renderCheckbox({ modelValue: false, 'onUpdate:modelValue': onUpdate })
    const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true })
    rootOf(wrapper).element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(onUpdate).toHaveBeenLastCalledWith(true)
  })

  it('禁用时不可交互', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderCheckbox({
      modelValue: false,
      disabled: true,
      'onUpdate:modelValue': onUpdate
    })
    const root = rootOf(wrapper)
    expect(root.attributes('disabled')).toBeDefined()
    expect(root.attributes('aria-disabled')).toBe('true')
    expect(root.attributes('data-disabled')).toBeDefined()
    await root.trigger('click')
    root.element.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }))
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('表单集成：传 name 渲染隐藏 checkbox，选中时 checked=true', async () => {
    const wrapper = renderCheckbox({ defaultValue: false, name: 'agree', value: 'yes' })
    const input = wrapper.find('input[type="checkbox"]')
    expect(input.exists()).toBe(true)
    expect(input.attributes('name')).toBe('agree')
    expect((input.element as HTMLInputElement).checked).toBe(false)

    await rootOf(wrapper).trigger('click')
    expect((input.element as HTMLInputElement).checked).toBe(true)
    expect((input.element as HTMLInputElement).value).toBe('yes')
  })

  it('axe 无障碍检查通过', async () => {
    const wrapper = renderCheckbox({ 'aria-label': '同意条款' })
    const results = await axe(rootOf(wrapper).element, { rules: { region: { enabled: false } } })
    expect(results).toHaveNoViolations()
  })
})
