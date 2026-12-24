import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { RatingRoot } from '../src'

function renderRating(props: Record<string, unknown> = {}, slots?: Record<string, unknown>) {
  return mount(RatingRoot, { props, slots })
}

function buttonsOf(wrapper: VueWrapper) {
  return wrapper.findAll('[data-vt-part="rating-button"]')
}

describe('RatingRoot（无头）', () => {
  it('输出 radiogroup 契约：默认 5 档、role / aria / data 钩子', () => {
    const wrapper = renderRating()
    const root = wrapper.find('[data-vt-part="rating-root"]')
    expect(root.attributes('role')).toBe('radiogroup')
    expect(root.attributes('aria-label')).toBe('评分')

    const buttons = buttonsOf(wrapper)
    expect(buttons).toHaveLength(5)
    expect(buttons[0].attributes('role')).toBe('radio')
    expect(buttons[0].attributes('aria-checked')).toBe('false')
    expect(buttons[0].attributes('data-state')).toBe('unchecked')
    expect(buttons[2].attributes('aria-label')).toBe('评分 3 / 5')
  })

  it('length 决定档位数；half-increments 每颗星拆成左半 / 右半两档', () => {
    const short = renderRating({ length: 3 })
    expect(buttonsOf(short)).toHaveLength(3)

    const half = renderRating({ halfIncrements: true })
    const halfButtons = buttonsOf(half)
    expect(halfButtons).toHaveLength(10)
    expect(halfButtons[0].attributes('data-half')).toBeDefined()
    expect(halfButtons[0].attributes('data-value')).toBe('0.5')
    expect(halfButtons[1].attributes('data-half')).toBeUndefined()
    expect(halfButtons[1].attributes('data-value')).toBe('1')
    expect(halfButtons[2].attributes('data-value')).toBe('1.5')
  })

  it('点击选中：非受控模式更新状态并 emit', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderRating({ 'onUpdate:modelValue': onUpdate })

    await buttonsOf(wrapper)[2].trigger('click')

    expect(onUpdate).toHaveBeenCalledWith(3)
    expect(buttonsOf(wrapper)[2].attributes('aria-checked')).toBe('true')
    expect(buttonsOf(wrapper)[2].attributes('data-state')).toBe('checked')
    expect(buttonsOf(wrapper)[0].attributes('aria-checked')).toBe('false')
  })

  it('受控模式：只 emit，状态以 modelValue 为准', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderRating({ modelValue: 2, 'onUpdate:modelValue': onUpdate })

    await buttonsOf(wrapper)[3].trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(4)
    expect(buttonsOf(wrapper)[3].attributes('aria-checked')).toBe('false')

    await wrapper.setProps({ modelValue: 4 })
    expect(buttonsOf(wrapper)[3].attributes('aria-checked')).toBe('true')
  })

  it('半星：点击左半档选中 0.5 档', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderRating({ halfIncrements: true, 'onUpdate:modelValue': onUpdate })

    await buttonsOf(wrapper)[0].trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(0.5)
  })

  it('readonly / disabled 时不可交互', async () => {
    const onUpdate = vi.fn()
    const readonly = renderRating({ readonly: true, 'onUpdate:modelValue': onUpdate })
    expect(readonly.find('[data-vt-part="rating-root"]').attributes('data-readonly')).toBeDefined()
    await buttonsOf(readonly)[1].trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()

    const disabled = renderRating({ disabled: true, 'onUpdate:modelValue': onUpdate })
    expect(disabled.find('[data-vt-part="rating-root"]').attributes('data-disabled')).toBeDefined()
    expect(buttonsOf(disabled)[1].attributes('disabled')).toBeDefined()
    await buttonsOf(disabled)[1].trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('clearable：再次点击当前分值归零', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderRating({
      modelValue: 3,
      clearable: true,
      'onUpdate:modelValue': onUpdate
    })

    await buttonsOf(wrapper)[2].trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(0)
  })

  it('hover：鼠标移入给出预览分值，移出复原', async () => {
    const wrapper = renderRating(
      { hover: true },
      {
        item: (scope: { value: number; isFilled: boolean; isHovered: boolean }) =>
          h('span', { class: 'item', 'data-value': scope.value }, String(scope.isHovered))
      }
    )

    await buttonsOf(wrapper)[2].trigger('mouseenter')
    const previewed = wrapper.findAll('.item')
    expect(previewed[0].text()).toBe('true')
    expect(previewed[2].text()).toBe('true')
    expect(previewed[3].text()).toBe('false')

    await buttonsOf(wrapper)[2].trigger('mouseleave')
    expect(wrapper.findAll('.item')[0].text()).toBe('false')
  })

  it('未开 hover 时鼠标移入不产生预览', async () => {
    const wrapper = renderRating(
      {},
      {
        item: (scope: { isHovered: boolean }) =>
          h('span', { class: 'item' }, String(scope.isHovered))
      }
    )
    await buttonsOf(wrapper)[2].trigger('mouseenter')
    expect(wrapper.findAll('.item')[0].text()).toBe('false')
  })

  it('键盘：方向键移动并选中，roving tabindex 跟随', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderRating({ modelValue: 2, 'onUpdate:modelValue': onUpdate })

    const buttons = buttonsOf(wrapper)
    expect(buttons[1].attributes('tabindex')).toBe('0')
    expect(buttons[0].attributes('tabindex')).toBe('-1')

    await buttons[1].trigger('keydown', { key: 'ArrowRight' })
    expect(onUpdate).toHaveBeenCalledWith(3)

    await wrapper.setProps({ modelValue: 3 })
    expect(buttonsOf(wrapper)[2].attributes('tabindex')).toBe('0')
    expect(buttonsOf(wrapper)[1].attributes('tabindex')).toBe('-1')
  })

  it('键盘：Home / End 跳到首末档', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderRating({ 'onUpdate:modelValue': onUpdate })

    await buttonsOf(wrapper)[2].trigger('keydown', { key: 'End' })
    expect(onUpdate).toHaveBeenLastCalledWith(5)

    await buttonsOf(wrapper)[2].trigger('keydown', { key: 'Home' })
    expect(onUpdate).toHaveBeenLastCalledWith(1)
  })

  it('clearable 只作用于点击：键盘移动到当前档不会把评分清零', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderRating({
      modelValue: 1,
      clearable: true,
      'onUpdate:modelValue': onUpdate
    })

    await buttonsOf(wrapper)[0].trigger('keydown', { key: 'Home' })
    expect(onUpdate).not.toHaveBeenCalledWith(0)

    await buttonsOf(wrapper)[0].trigger('keydown', { key: 'ArrowLeft' })
    expect(onUpdate).not.toHaveBeenCalledWith(0)
  })

  it('length 变小时清掉过期的 hover 预览', async () => {
    const wrapper = renderRating(
      { hover: true, length: 5 },
      {
        item: (scope: { isHovered: boolean }) =>
          h('span', { class: 'item' }, String(scope.isHovered))
      }
    )

    await buttonsOf(wrapper)[3].trigger('mouseenter')
    expect(wrapper.findAll('.item')[0].text()).toBe('true')

    await wrapper.setProps({ length: 2 })
    expect(wrapper.findAll('.item')[0].text()).toBe('false')
  })

  it('表单集成：传 name 渲染隐藏 radio，选中态跟随', async () => {
    const wrapper = renderRating({ modelValue: 2, name: 'score' })
    const radios = wrapper.findAll('input[type="radio"]')
    expect(radios).toHaveLength(5)
    expect(radios[0].attributes('name')).toBe('score')
    expect((radios[0].element as HTMLInputElement).checked).toBe(false)
    expect((radios[1].element as HTMLInputElement).checked).toBe(true)
  })

  it('item 插槽拿到分值 / 索引 / 评分', () => {
    const wrapper = renderRating(
      { modelValue: 2 },
      {
        item: (scope: { value: number; index: number; rating: number }) =>
          h('span', { class: 'item' }, `${scope.value}-${scope.index}-${scope.rating}`)
      }
    )
    expect(wrapper.findAll('.item')[0].text()).toBe('1-0-2')
  })

  it('axe 无障碍检查通过', async () => {
    const wrapper = renderRating({ modelValue: 3 })
    const results = await axe(wrapper.element, { rules: { region: { enabled: false } } })
    expect(results).toHaveNoViolations()
  })
})
