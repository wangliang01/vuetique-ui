import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from '../src'

function renderGroup(props: Record<string, unknown> = {}) {
  return mount(RadioGroupRoot, {
    props: { 'aria-label': '套餐', ...props },
    slots: {
      default: () => [
        h(RadioGroupItem, { value: 'a' }, () => [h(RadioGroupIndicator), 'A']),
        h(RadioGroupItem, { value: 'b' }, () => [h(RadioGroupIndicator), 'B']),
        h(RadioGroupItem, { value: 'c', disabled: true }, () => [h(RadioGroupIndicator), 'C'])
      ]
    }
  })
}

const itemsOf = (wrapper: VueWrapper) => wrapper.findAll('[data-vt-part="radio"]')

function keydown(selector: { element: Element }, key: string) {
  const event = new KeyboardEvent('keydown', { key, cancelable: true, bubbles: true })
  selector.element.dispatchEvent(event)
  return event
}

describe('RadioGroupRoot / RadioGroupItem / RadioGroupIndicator（无头）', () => {
  it('输出 radiogroup / radio 语义与 data-* 钩子', () => {
    const wrapper = renderGroup()
    const root = wrapper.find('[role="radiogroup"]')
    expect(root.attributes('aria-orientation')).toBe('vertical')
    expect(root.attributes('data-orientation')).toBe('vertical')
    expect(itemsOf(wrapper)).toHaveLength(3)
    const first = itemsOf(wrapper)[0]
    expect(first.element.tagName).toBe('BUTTON')
    expect(first.attributes('role')).toBe('radio')
    expect(first.attributes('aria-checked')).toBe('false')
    expect(first.attributes('data-state')).toBe('unchecked')
    // 未选中时指示器不渲染
    expect(wrapper.find('[data-vt-part="radio-indicator"]').exists()).toBe(false)
  })

  it('Roving tabindex：没有选中项时第一个可用项是 Tab 入口', async () => {
    const wrapper = renderGroup()
    await nextTick()
    const items = itemsOf(wrapper)
    expect(items[0].attributes('tabindex')).toBe('0')
    expect(items[1].attributes('tabindex')).toBe('-1')
    expect(items[2].attributes('tabindex')).toBe('-1')
  })

  it('点击选中；选中项成为 Tab 入口，指示器出现', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderGroup({ 'onUpdate:modelValue': onUpdate })
    await nextTick()
    await itemsOf(wrapper)[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith('b')
    await nextTick()
    const items = itemsOf(wrapper)
    expect(items[1].attributes('aria-checked')).toBe('true')
    expect(items[1].attributes('data-state')).toBe('checked')
    expect(items[1].attributes('tabindex')).toBe('0')
    expect(items[0].attributes('tabindex')).toBe('-1')
    const indicator = wrapper.find('[data-vt-part="radio-indicator"]')
    expect(indicator.exists()).toBe(true)
    expect(indicator.attributes('data-state')).toBe('checked')
  })

  it('方向键（vertical）：ArrowDown / ArrowUp 移动并选中，跳过禁用项并循环', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderGroup({ defaultValue: 'a', 'onUpdate:modelValue': onUpdate })
    await nextTick()

    const down = keydown(itemsOf(wrapper)[0], 'ArrowDown')
    expect(down.defaultPrevented).toBe(true)
    expect(onUpdate).toHaveBeenLastCalledWith('b')

    // B → 跳过禁用的 C → 循环回 A
    keydown(itemsOf(wrapper)[1], 'ArrowDown')
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith('a')

    // A → ArrowUp 循环到最后一个可用项 B
    keydown(itemsOf(wrapper)[0], 'ArrowUp')
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith('b')
    expect(itemsOf(wrapper)[1].attributes('aria-checked')).toBe('true')
  })

  it('方向键（horizontal）：ArrowRight / ArrowLeft；上下键不响应', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderGroup({
      orientation: 'horizontal',
      defaultValue: 'a',
      'onUpdate:modelValue': onUpdate
    })
    await nextTick()
    const root = wrapper.find('[role="radiogroup"]')
    expect(root.attributes('aria-orientation')).toBe('horizontal')

    keydown(itemsOf(wrapper)[0], 'ArrowDown')
    expect(onUpdate).not.toHaveBeenCalled()

    const right = keydown(itemsOf(wrapper)[0], 'ArrowRight')
    expect(right.defaultPrevented).toBe(true)
    expect(onUpdate).toHaveBeenLastCalledWith('b')

    keydown(itemsOf(wrapper)[1], 'ArrowLeft')
    expect(onUpdate).toHaveBeenLastCalledWith('a')
  })

  it('受控：只 emit，值以 modelValue 为准', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderGroup({ modelValue: 'a', 'onUpdate:modelValue': onUpdate })
    await nextTick()
    await itemsOf(wrapper)[1].trigger('click')
    expect(onUpdate).toHaveBeenCalledWith('b')
    expect(itemsOf(wrapper)[0].attributes('aria-checked')).toBe('true')
    await wrapper.setProps({ modelValue: 'b' })
    expect(itemsOf(wrapper)[1].attributes('aria-checked')).toBe('true')
  })

  it('禁用项与禁用的组不可交互', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderGroup({ 'onUpdate:modelValue': onUpdate })
    await nextTick()
    const disabledItem = itemsOf(wrapper)[2]
    expect(disabledItem.attributes('disabled')).toBeDefined()
    expect(disabledItem.attributes('data-disabled')).toBeDefined()
    await disabledItem.trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()

    const group = renderGroup({ disabled: true, 'onUpdate:modelValue': onUpdate })
    await nextTick()
    expect(group.find('[role="radiogroup"]').attributes('aria-disabled')).toBe('true')
    await itemsOf(group)[0].trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('表单集成：name 渲染隐藏 input，只有选中后才出现并带上值', async () => {
    const wrapper = renderGroup({ name: 'plan', defaultValue: '' })
    expect(wrapper.find('input[type="hidden"]').exists()).toBe(false)
    await nextTick()
    await itemsOf(wrapper)[1].trigger('click')
    const input = wrapper.find('input[type="hidden"]')
    expect(input.exists()).toBe(true)
    expect(input.attributes('name')).toBe('plan')
    expect((input.element as HTMLInputElement).value).toBe('b')
  })

  it('axe 无障碍检查通过', async () => {
    const wrapper = renderGroup({ defaultValue: 'a' })
    await nextTick()
    const results = await axe(wrapper.find('[role="radiogroup"]').element, {
      rules: { region: { enabled: false } }
    })
    expect(results).toHaveNoViolations()
  })
})
