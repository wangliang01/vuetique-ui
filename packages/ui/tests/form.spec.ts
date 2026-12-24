import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { VtCheckbox, VtForm, VtFormField, VtTextField } from '../src'

const requiredRule = (v: unknown) => (v ? true : '必填')

function mountForm(slot: () => ReturnType<typeof h>, props?: Record<string, unknown>) {
  return mount(VtForm, { props, slots: { default: slot } })
}

describe('VtForm（Vuetify 语义）', () => {
  it('validate() 返回 { valid, errors }，规则函数收到字段值', async () => {
    const rule = vi.fn((value: unknown) => (value ? true : '请输入邮箱'))
    const form = mountForm(() =>
      h(VtFormField, { id: 'email', label: '邮箱' }, () =>
        h(VtTextField, { modelValue: '', rules: [rule] })
      )
    )

    const result = await form.vm.validate()
    expect(result).toEqual({
      valid: false,
      errors: [{ id: 'email', errorMessages: ['请输入邮箱'] }]
    })
    expect(rule).toHaveBeenCalledWith('')
    await nextTick()
    expect(form.find('.vt-field__error').text()).toBe('请输入邮箱')
    expect(form.find('input').attributes('aria-invalid')).toBe('true')
    expect(form.find('input').attributes('aria-describedby')).toBe('email-error')
  })

  it('规则全部通过时 valid=true；reset() 清空校验错误', async () => {
    const form = mountForm(() =>
      h(VtFormField, { id: 'name', label: '姓名' }, () =>
        h(VtTextField, { modelValue: '王亮', rules: [requiredRule] })
      )
    )

    expect(await form.vm.validate()).toEqual({ valid: true, errors: [] })
    await form.vm.reset()
    await nextTick()
    expect(form.find('.vt-field__error').exists()).toBe(false)
  })

  it('字段卸载后不再参与校验；动态新增字段会注册', async () => {
    const show = { value: true }
    const App = defineComponent({
      setup() {
        return () =>
          h(VtForm, null, {
            default: () =>
              show.value
                ? h(VtFormField, { id: 'a' }, () => h(VtTextField, { rules: [() => '错误 A'] }))
                : null
          })
      }
    })
    const form = mount(App)
    expect((await form.findComponent(VtForm).vm.validate()).errors).toHaveLength(1)
    show.value = false
    await form.vm.$forceUpdate()
    await nextTick()
    expect((await form.findComponent(VtForm).vm.validate()).errors).toHaveLength(0)
  })

  it('validate-on = blur 时值变化不自动校验，失焦才校验', async () => {
    const field = mount(VtFormField, {
      props: { id: 'x' },
      slots: { default: () => h(VtTextField, { rules: [requiredRule], validateOn: 'blur' }) }
    })
    const input = field.find('input')
    await input.setValue('ok')
    expect(field.find('.vt-field__error').exists()).toBe(false)
    await input.trigger('blur')
    expect(field.find('.vt-field__error').exists()).toBe(false)
  })

  it('VtCheckbox rules 参与 VtForm 校验并关联 FormField 错误', async () => {
    const form = mountForm(() =>
      h(VtFormField, { id: 'consent', label: '条款' }, () =>
        h(VtCheckbox, {
          value: 'yes',
          falseValue: 'no',
          modelValue: 'no',
          label: '我同意',
          rules: [(value: unknown) => (value === 'yes' ? true : '请先同意')]
        })
      )
    )

    expect(await form.vm.validate()).toEqual({
      valid: false,
      errors: [{ id: 'consent', errorMessages: ['请先同意'] }]
    })
    expect(form.find('.vt-field__error').text()).toBe('请先同意')
    expect(form.find('.vt-checkbox__root').attributes('aria-describedby')).toBe('consent-error')
    expect(form.find('.vt-checkbox__root').attributes('aria-invalid')).toBe('true')
  })

  it('validate-on = input 时值变化自动校验', async () => {
    const value = ref('x')
    const App = defineComponent({
      setup() {
        return () =>
          h(VtFormField, { id: 'y' }, () =>
            h(VtTextField, {
              modelValue: value.value,
              'onUpdate:modelValue': (next: string) => (value.value = next),
              rules: [requiredRule],
              validateOn: 'input'
            })
          )
      }
    })
    const field = mount(App)
    const input = field.find('input')
    ;(input.element as HTMLInputElement).value = ''
    await input.trigger('input')
    await nextTick()
    expect(field.find('.vt-field__error').text()).toBe('必填')
  })
})

describe('VtFormField（Vuetify 语义）', () => {
  it('counter 显示字符数', async () => {
    const wrapper = mount(VtFormField, {
      props: { label: '邮箱', hint: '用于接收通知', counter: 10 },
      slots: { default: () => h(VtTextField) }
    })
    const input = wrapper.find('input')
    await input.setValue('abc')
    await nextTick()
    expect(input.element.value).toBe('abc')
    expect(wrapper.find('.vt-field__counter').text()).toBe('3 / 10')
  })

  it('显式 prop 优先于字段上下文', () => {
    const wrapper = mount(VtFormField, {
      props: { label: '名称', error: '字段错误', disabled: true, required: true, id: 'field-id' },
      slots: {
        default: () =>
          h(VtTextField, { id: 'control-id', disabled: false, error: false, required: false })
      }
    })
    const input = wrapper.find('input')
    expect(input.attributes('id')).toBe('control-id')
    expect(input.attributes('disabled')).toBeUndefined()
    expect(input.attributes('aria-invalid')).toBeUndefined()
    expect(input.attributes('required')).toBeUndefined()
    expect(wrapper.find('label').attributes('for')).toBe('field-id')
  })
})
