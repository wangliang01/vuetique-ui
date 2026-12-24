import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtBtn, VtCheckbox, VtFormField, VtRadio, VtRadioGroup, VtTextField } from '../src'

const axeRules = { rules: { region: { enabled: false } } }

describe('VtTextField（默认皮肤）', () => {
  it('外层 .vt-text-field 承载变体 / 密度 / 状态钩子，内层是原生 input；v-model 正常 emit', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtTextField, {
      props: { variant: 'outlined', density: 'compact', 'onUpdate:modelValue': onUpdate },
      attrs: { placeholder: '请输入邮箱', type: 'email' }
    })
    const wrap = wrapper.find('.vt-text-field')
    expect(wrap.attributes('data-variant')).toBe('outlined')
    expect(wrap.attributes('data-density')).toBe('compact')
    const input = wrapper.find('input.vt-text-field__input')
    expect(input.attributes('placeholder')).toBe('请输入邮箱')
    expect(input.attributes('type')).toBe('email')
    expect(input.attributes('data-vt-part')).toBe('input')

    const el = input.element as HTMLInputElement
    el.value = 'a@b.com'
    await input.trigger('input')
    expect(onUpdate).toHaveBeenLastCalledWith('a@b.com')
  })

  it('prepend-inner / append-inner 插槽与默认图标', () => {
    const wrapper = mount(VtTextField, {
      props: { prependIcon: 'tabler-search', appendIcon: 'tabler-x' },
      slots: {
        'prepend-inner': () => h('span', { class: 'at' }, '@'),
        'append-inner': () => h('span', { class: 'suf' }, 'kg')
      }
    })
    expect(wrapper.find('.vt-text-field__prepend .vt-icon').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__append .vt-icon').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__prepend-inner .at').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__append-inner .suf').exists()).toBe(true)
  })

  it('disabled / error 同时标在外层与 input 上', () => {
    const wrapper = mount(VtTextField, { props: { disabled: true, error: true } })
    const wrap = wrapper.find('.vt-text-field')
    expect(wrap.attributes('data-disabled')).toBeDefined()
    expect(wrap.attributes('data-invalid')).toBeDefined()
    const input = wrapper.find('input')
    expect(input.attributes('disabled')).toBeDefined()
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('data-invalid')).toBeDefined()
  })

  it('未传 disabled / error 时不带对应的状态钩子（Boolean prop 不被误转）', () => {
    const wrapper = mount(VtTextField)
    expect(wrapper.find('.vt-text-field').attributes('data-disabled')).toBeUndefined()
    expect(wrapper.find('.vt-text-field').attributes('data-invalid')).toBeUndefined()
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined()
  })
})

describe('VtFormField（默认皮肤）', () => {
  it('label 的 for、description / error 的 id 与 input 的 aria-* 自动关联', () => {
    const wrapper = mount(VtFormField, {
      props: {
        label: '邮箱',
        description: '用于接收通知',
        error: '邮箱格式不正确',
        required: true
      },
      slots: { default: () => h(VtTextField, { placeholder: 'name@example.com' }) }
    })
    const input = wrapper.find('input')
    const id = input.attributes('id')
    expect(id).toBeTruthy()
    expect(wrapper.find('label').attributes('for')).toBe(id)
    expect(wrapper.find('label').text()).toContain('邮箱')
    expect(wrapper.find('.vt-field__required').attributes('aria-hidden')).toBe('true')

    const description = wrapper.find('.vt-field__description')
    const error = wrapper.find('.vt-field__error')
    expect(description.attributes('id')).toBe(`${id}-description`)
    expect(error.attributes('id')).toBe(`${id}-error`)
    expect(error.attributes('role')).toBe('alert')
    expect(error.text()).toBe('邮箱格式不正确')

    expect(input.attributes('aria-describedby')).toBe(`${id}-description ${id}-error`)
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('required')).toBeDefined()
    expect(wrapper.find('.vt-text-field').attributes('data-invalid')).toBeDefined()
    expect(wrapper.find('.vt-field').attributes('data-invalid')).toBeDefined()
  })

  it('disabled 字段：内部控件禁用，且能通过显式 disabled=false 关闭继承', () => {
    const wrapper = mount(VtFormField, {
      props: { label: '名称', disabled: true },
      slots: { default: () => h(VtTextField) }
    })
    expect(wrapper.find('input').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.vt-field').attributes('data-disabled')).toBeDefined()

    const overridden = mount(VtFormField, {
      props: { label: '名称', disabled: true },
      slots: { default: () => h(VtTextField, { disabled: false }) }
    })
    expect(overridden.find('input').attributes('disabled')).toBeUndefined()
  })

  it('RadioGroup：aria-labelledby 指向 label；没有 label 时不输出 aria-labelledby', () => {
    const wrapper = mount(VtFormField, {
      props: { label: '套餐', error: '请选择套餐' },
      slots: {
        default: () =>
          h(VtRadioGroup, {
            options: [
              { label: '基础版', value: 'basic' },
              { label: '专业版', value: 'pro' }
            ]
          })
      }
    })
    const group = wrapper.find('[role="radiogroup"]')
    const label = wrapper.find('label')
    expect(group.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(group.attributes('aria-describedby')).toContain('-error')
    expect(group.attributes('aria-invalid')).toBe('true')

    const noLabel = mount(VtFormField, {
      props: { description: '仅描述' },
      slots: { default: () => h(VtRadioGroup, { options: [{ label: 'A', value: 'a' }] }) }
    })
    expect(noLabel.find('[role="radiogroup"]').attributes('aria-labelledby')).toBeUndefined()
  })
})

describe('VtCheckbox（Vuetify 语义）', () => {
  it('density / label 插槽与非受控切换', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtCheckbox, {
      props: { density: 'compact', label: '记住我', 'onUpdate:modelValue': onUpdate },
      slots: {
        label: ({ label }: { label: string }) => h('strong', { class: 'custom-label' }, label)
      }
    })
    expect(wrapper.find('.vt-checkbox').attributes('data-density')).toBe('compact')
    expect(wrapper.find('.vt-checkbox__label .custom-label').text()).toBe('记住我')
    expect(wrapper.find('.vt-checkbox__indicator').attributes('data-state')).toBe('unchecked')
    expect(wrapper.find('.vt-checkbox__indicator svg').exists()).toBe(false)

    const root = wrapper.find('.vt-checkbox__root')
    expect(root.attributes('role')).toBe('checkbox')
    await root.trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(true)
    expect(root.attributes('data-state')).toBe('checked')
    expect(wrapper.find('.vt-checkbox__indicator svg').exists()).toBe(true)
  })

  it('value / trueValue / falseValue 驱动模型值；受控更新等待父级回写', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtCheckbox, {
      props: {
        modelValue: 'off',
        value: 'on',
        falseValue: 'off',
        'onUpdate:modelValue': onUpdate
      }
    })
    const root = wrapper.find('.vt-checkbox__root')
    expect(root.attributes('data-state')).toBe('unchecked')
    await root.trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith('on')
    expect(root.attributes('data-state')).toBe('unchecked')

    await wrapper.setProps({ modelValue: 'on' })
    expect(root.attributes('data-state')).toBe('checked')
  })

  it('静态 indeterminate 可被点击清除；受控 indeterminate 等待父级回写', async () => {
    const uncontrolled = mount(VtCheckbox, { props: { indeterminate: true } })
    const root = uncontrolled.find('.vt-checkbox__root')
    expect(root.attributes('data-state')).toBe('indeterminate')
    await root.trigger('click')
    expect(root.attributes('data-state')).toBe('checked')

    const onIndeterminate = vi.fn()
    const controlled = mount(VtCheckbox, {
      props: {
        modelValue: false,
        indeterminate: true,
        'onUpdate:indeterminate': onIndeterminate
      }
    })
    await controlled.find('.vt-checkbox__root').trigger('click')
    expect(onIndeterminate).toHaveBeenLastCalledWith(false)
    expect(controlled.find('.vt-checkbox__root').attributes('data-state')).toBe('indeterminate')
    await controlled.setProps({ modelValue: true, indeterminate: false })
    expect(controlled.find('.vt-checkbox__root').attributes('data-state')).toBe('checked')
  })

  it('rules 校验返回错误并设置 aria-invalid', async () => {
    const rule = vi.fn((value: unknown) => (value === 'yes' ? true : '必须同意'))
    const wrapper = mount(VtCheckbox, {
      props: { value: 'yes', rules: [rule], label: '同意条款' }
    })
    expect(await wrapper.vm.validate()).toEqual(['必须同意'])
    expect(rule).toHaveBeenCalledWith(false)
    expect(wrapper.find('.vt-checkbox__root').attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('[role="alert"]').text()).toBe('必须同意')
  })

  it('name + value 按选中模型值提交原生表单', () => {
    const wrapper = mount(VtCheckbox, {
      props: { name: 'choice', value: 'yes', modelValue: 'yes', label: '同意' },
      attachTo: document.body
    })
    const form = document.createElement('form')
    form.append(wrapper.element)
    expect(new FormData(form).get('choice')).toBe('yes')
    wrapper.unmount()
  })
})

describe('VtRadioGroup（默认皮肤）', () => {
  it('options 便利写法：渲染单选项，点击选中', async () => {
    const wrapper = mount(VtRadioGroup, {
      props: {
        density: 'compact',
        options: [
          { label: '基础版', value: 'basic' },
          { label: '专业版', value: 'pro' },
          { label: '旗舰版', value: 'max', disabled: true }
        ]
      }
    })
    const group = wrapper.find('.vt-radio-group')
    expect(group.attributes('data-density')).toBe('compact')
    const control = wrapper.find('[role="radiogroup"]')
    expect(control.attributes('role')).toBe('radiogroup')
    const items = wrapper.findAll('.vt-radio')
    expect(items).toHaveLength(3)
    expect(items[2].attributes('disabled')).toBeDefined()
    expect(wrapper.findAll('.vt-radio__indicator')).toHaveLength(3)

    await items[1].trigger('click')
    expect(items[1].attributes('aria-checked')).toBe('true')
    expect(wrapper.findAll('.vt-radio__indicator')[1].attributes('data-state')).toBe('checked')
  })

  it('复合写法 + 横向排列', () => {
    const wrapper = mount(VtRadioGroup, {
      props: { direction: 'horizontal' },
      slots: {
        default: () => [
          h(VtRadio, { value: 'a' }, () => 'A'),
          h(VtRadio, { value: 'b' }, () => 'B')
        ]
      }
    })
    expect(wrapper.find('.vt-radio-group').attributes('data-direction')).toBe('horizontal')
    expect(wrapper.findAll('.vt-radio')).toHaveLength(2)
  })
})

describe('axe 无障碍检查（Wave A 组件）', () => {
  it('VtBtn / VtTextField / VtCheckbox / VtFormField + VtRadioGroup', async () => {
    const button = mount(VtBtn, { slots: { default: () => '保存' }, attachTo: document.body })
    expect(await axe(button.find('.vt-btn').element, axeRules)).toHaveNoViolations()
    button.unmount()

    const field = mount(VtFormField, {
      props: { label: '邮箱', description: '用于接收通知' },
      slots: { default: () => h(VtTextField, { type: 'email' }) },
      attachTo: document.body
    })
    expect(await axe(field.element, axeRules)).toHaveNoViolations()
    field.unmount()

    const checkbox = mount(VtCheckbox, {
      props: { label: '同意条款' },
      attachTo: document.body
    })
    expect(await axe(checkbox.element, axeRules)).toHaveNoViolations()
    checkbox.unmount()

    const radio = mount(VtFormField, {
      props: { label: '套餐' },
      slots: {
        default: () =>
          h(VtRadioGroup, {
            options: [
              { label: '基础版', value: 'basic' },
              { label: '专业版', value: 'pro' }
            ]
          })
      },
      attachTo: document.body
    })
    expect(await axe(radio.element, axeRules)).toHaveNoViolations()
    radio.unmount()
  })
})
