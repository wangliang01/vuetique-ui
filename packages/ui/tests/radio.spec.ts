import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtForm, VtFormField, VtRadio, VtRadioGroup } from '../src'

const axeRules = { rules: { region: { enabled: false } } }

const options = [
  { label: '基础版', value: 'basic' },
  { label: '专业版', value: 'pro' },
  { label: '旗舰版', value: 'max', disabled: true }
]

describe('VtRadioGroup（Vuetify 语义）', () => {
  it('options 便利写法：渲染选项、点击选中，指示器跟随 data-state', async () => {
    const wrapper = mount(VtRadioGroup, { props: { options } })

    expect(wrapper.find('.vt-radio-group').attributes('data-density')).toBe('default')
    const control = wrapper.find('[role="radiogroup"]')
    expect(control.classes()).toContain('vt-radio-group__control')

    const items = wrapper.findAll('.vt-radio')
    expect(items).toHaveLength(3)
    expect(items[2].attributes('disabled')).toBeDefined()
    expect(wrapper.findAll('.vt-radio__indicator')).toHaveLength(3)

    await items[1].trigger('click')
    expect(items[1].attributes('aria-checked')).toBe('true')
    expect(wrapper.findAll('.vt-radio__indicator')[1].attributes('data-state')).toBe('checked')
  })

  it('复合写法：VtRadio 的 label 属性与 label 插槽', () => {
    const wrapper = mount(VtRadioGroup, {
      props: { modelValue: 'basic' },
      slots: {
        default: () => [
          h(VtRadio, { value: 'basic', label: '基础版' }),
          h(VtRadio, { value: 'pro' }, { label: () => h('strong', { class: 'custom' }, '专业版') })
        ]
      }
    })

    const items = wrapper.findAll('.vt-radio')
    expect(items[0].find('.vt-radio__label').text()).toBe('基础版')
    expect(items[1].find('.vt-radio__label .custom').text()).toBe('专业版')
  })

  it('复合写法：仅传默认插槽时渲染自定义内容', () => {
    const wrapper = mount(VtRadioGroup, {
      slots: {
        default: () => [
          h(VtRadio, { value: 'a' }, () => h('span', { class: 'custom-content' }, '选项 A'))
        ]
      }
    })

    expect(wrapper.find('.vt-radio .custom-content').text()).toBe('选项 A')
    expect(wrapper.find('.vt-radio__label').exists()).toBe(false)
  })

  it('defaultValue 决定非受控初始选中项', () => {
    const wrapper = mount(VtRadioGroup, { props: { defaultValue: 'pro', options } })
    expect(wrapper.findAll('.vt-radio')[1].attributes('aria-checked')).toBe('true')
  })

  it('density：组级密度下发到选项，选项可单独覆盖', () => {
    const group = mount(VtRadioGroup, { props: { density: 'compact', options } })
    expect(group.find('.vt-radio-group').attributes('data-density')).toBe('compact')
    expect(group.find('.vt-radio').attributes('data-density')).toBeUndefined()

    const item = mount(VtRadioGroup, {
      props: { density: 'compact' },
      slots: { default: () => [h(VtRadio, { value: 'basic', density: 'comfortable' })] }
    })
    expect(item.find('.vt-radio').attributes('data-density')).toBe('comfortable')
  })

  it('color：语义色落到 data-color，自定义色落到 CSS 变量', () => {
    const semantic = mount(VtRadioGroup, { props: { color: 'secondary', options } })
    expect(semantic.find('.vt-radio-group').attributes('data-color')).toBe('secondary')
    expect(semantic.find('.vt-radio').attributes('data-color')).toBeUndefined()

    const custom = mount(VtRadioGroup, { props: { color: '#ff0000', options } })
    expect(custom.find('.vt-radio-group').attributes('data-color')).toBeUndefined()
    expect(custom.find('.vt-radio-group').attributes('style')).toContain('--vt-radio-accent')
  })

  it('inline 只负责横排；direction 决定方向键与 aria-orientation', async () => {
    const inline = mount(VtRadioGroup, { props: { inline: true, options } })
    expect(inline.find('.vt-radio-group').attributes('data-inline')).toBe('')
    expect(inline.find('.vt-radio-group').attributes('data-direction')).toBe('vertical')
    expect(inline.find('[role="radiogroup"]').attributes('aria-orientation')).toBe('vertical')

    const vertical = mount(VtRadioGroup, { props: { options } })
    expect(vertical.find('.vt-radio-group').attributes('data-direction')).toBe('vertical')
    expect(vertical.find('[role="radiogroup"]').attributes('aria-orientation')).toBe('vertical')

    const horizontal = mount(VtRadioGroup, {
      props: { direction: 'horizontal', inline: true, options }
    })
    expect(horizontal.find('.vt-radio-group').attributes('data-direction')).toBe('horizontal')
    expect(horizontal.find('[role="radiogroup"]').attributes('aria-orientation')).toBe('horizontal')
  })

  it('方向键：vertical 用上下键，horizontal 用左右键，并跳过禁用项', async () => {
    const vertical = mount(VtRadioGroup, {
      props: {
        options: [
          { label: 'A', value: 'a' },
          { label: 'B', value: 'b', disabled: true },
          { label: 'C', value: 'c' }
        ]
      }
    })
    const verticalItems = vertical.findAll('.vt-radio')
    await verticalItems[0].trigger('keydown', { key: 'ArrowDown' })
    expect(verticalItems[2].attributes('aria-checked')).toBe('true')

    const horizontal = mount(VtRadioGroup, {
      props: {
        direction: 'horizontal',
        options: [
          { label: 'A', value: 'a' },
          { label: 'B', value: 'b', disabled: true },
          { label: 'C', value: 'c' }
        ]
      }
    })
    const horizontalItems = horizontal.findAll('.vt-radio')
    await horizontalItems[0].trigger('keydown', { key: 'ArrowRight' })
    expect(horizontalItems[2].attributes('aria-checked')).toBe('true')
    await horizontalItems[2].trigger('keydown', { key: 'ArrowLeft' })
    expect(horizontalItems[0].attributes('aria-checked')).toBe('true')
  })

  it('受控 v-model：点击只 emit，等父级回写才生效', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtRadioGroup, {
      props: { modelValue: 'basic', options, 'onUpdate:modelValue': onUpdate }
    })

    await wrapper.findAll('.vt-radio')[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith('pro')
    expect(wrapper.findAll('.vt-radio')[1].attributes('aria-checked')).toBe('false')

    await wrapper.setProps({ modelValue: 'pro' })
    expect(wrapper.findAll('.vt-radio')[1].attributes('aria-checked')).toBe('true')
  })

  it('group label：渲染组标签并作为 radiogroup 的可访问名称', () => {
    const wrapper = mount(VtRadioGroup, { props: { label: '套餐', options } })
    const label = wrapper.find('.vt-radio-group__label')
    expect(label.text()).toBe('套餐')
    expect(wrapper.find('[role="radiogroup"]').attributes('aria-labelledby')).toBe(
      label.attributes('id')
    )
  })

  it('rules 校验失败：aria-invalid 生效并渲染错误消息', async () => {
    const rule = vi.fn((value: unknown) => (value ? true : '请选择套餐'))
    const wrapper = mount(VtRadioGroup, { props: { rules: [rule], options } })

    expect(await wrapper.vm.validate()).toEqual(['请选择套餐'])
    expect(rule).toHaveBeenCalledWith('')
    expect(wrapper.find('[role="radiogroup"]').attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('.vt-radio-group').attributes('data-invalid')).toBe('')
    const message = wrapper.find('.vt-radio-group__message')
    expect(message.text()).toBe('请选择套餐')
    expect(message.attributes('role')).toBe('alert')
  })

  it('在 FormField 内：错误交给字段外壳展示', async () => {
    const wrapper = mount(VtFormField, {
      props: { id: 'plan', label: '套餐' },
      slots: {
        default: () => h(VtRadioGroup, { rules: [(value) => (value ? true : '请选择套餐')] })
      }
    })

    await wrapper.findComponent(VtRadioGroup).vm.validate()
    await nextTick()
    expect(wrapper.find('.vt-field__error').text()).toBe('请选择套餐')
    expect(wrapper.find('[role="radiogroup"]').attributes('aria-describedby')).toContain(
      'plan-error'
    )
    expect(wrapper.find('.vt-radio-group__message').exists()).toBe(false)
  })

  it('参与 VtForm 校验：validate() 汇总错误', async () => {
    const form = mount(VtForm, {
      slots: {
        default: () =>
          h(VtFormField, { id: 'plan', label: '套餐' }, () =>
            h(VtRadioGroup, { rules: [(value) => (value ? true : '请选择套餐')] })
          )
      }
    })

    expect(await form.vm.validate()).toEqual({
      valid: false,
      errors: [{ id: 'plan', errorMessages: ['请选择套餐'] }]
    })
  })

  it('name + 选中值参与原生表单提交', () => {
    const wrapper = mount(VtRadioGroup, {
      props: { name: 'plan', modelValue: 'pro', options },
      attachTo: document.body
    })
    const form = document.createElement('form')
    form.append(wrapper.element)
    expect(new FormData(form).get('plan')).toBe('pro')
    wrapper.unmount()
  })

  it('disabled：整组禁用时选项不可选', async () => {
    const wrapper = mount(VtRadioGroup, { props: { disabled: true, options } })
    expect(wrapper.find('.vt-radio-group').attributes('data-disabled')).toBe('')
    expect(wrapper.findAll('.vt-radio')[0].attributes('disabled')).toBeDefined()

    await wrapper.findAll('.vt-radio')[0].trigger('click')
    expect(wrapper.findAll('.vt-radio')[0].attributes('aria-checked')).toBe('false')
  })

  it('在 FormField 内：aria-labelledby 指向字段标签，继承 describedby / invalid', () => {
    const wrapper = mount(VtFormField, {
      props: { label: '套餐', error: '请选择套餐' },
      slots: { default: () => h(VtRadioGroup, { options }) }
    })

    const control = wrapper.find('[role="radiogroup"]')
    expect(control.attributes('aria-labelledby')).toBe(wrapper.find('label').attributes('id'))
    expect(control.attributes('aria-describedby')).toContain('-error')
    expect(control.attributes('aria-invalid')).toBe('true')
  })

  it('axe 无障碍检查', async () => {
    const wrapper = mount(VtRadioGroup, {
      props: { label: '套餐', options },
      attachTo: document.body
    })
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })
})
