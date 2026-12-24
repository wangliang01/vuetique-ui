import { describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { InputRoot, provideFormField } from '../src'

function Field(props: { invalid?: boolean; required?: boolean; disabled?: boolean }) {
  return defineComponent({
    setup(_, { slots }) {
      provideFormField({
        id: computed(() => 'field-1'),
        labelId: computed(() => 'field-1-label'),
        describedBy: computed(() => 'field-1-description field-1-error'),
        invalid: computed(() => Boolean(props.invalid)),
        required: computed(() => Boolean(props.required)),
        disabled: computed(() => Boolean(props.disabled))
      })
      return () => slots.default?.()
    }
  })
}

describe('InputRoot（无头）', () => {
  it('渲染原生 <input>，输出 data-vt-part="input"', () => {
    const wrapper = mount(InputRoot, { attrs: { placeholder: '请输入' } })
    const input = wrapper.find('[data-vt-part="input"]')
    expect(input.element.tagName).toBe('INPUT')
    expect(input.attributes('placeholder')).toBe('请输入')
  })

  it('v-model：非受控输入会 emit update:modelValue', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(InputRoot, {
      props: { defaultValue: '', 'onUpdate:modelValue': onUpdate }
    })
    const input = wrapper.find('input')
    const el = input.element as HTMLInputElement
    el.value = 'hello'
    await input.trigger('input')
    expect(onUpdate).toHaveBeenLastCalledWith('hello')
    expect(el.value).toBe('hello')
  })

  it('受控：只 emit，值以 modelValue 为准', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(InputRoot, {
      props: { modelValue: 'a', 'onUpdate:modelValue': onUpdate }
    })
    const input = wrapper.find('input')
    ;(input.element as HTMLInputElement).value = 'ab'
    await input.trigger('input')
    expect(onUpdate).toHaveBeenCalledWith('ab')
    await wrapper.setProps({ modelValue: 'ab' })
    expect((input.element as HTMLInputElement).value).toBe('ab')
  })

  it('输入法组合期间不提交中间值，compositionend 才提交', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(InputRoot, {
      props: { defaultValue: '', 'onUpdate:modelValue': onUpdate }
    })
    const input = wrapper.find('input')
    const el = input.element as HTMLInputElement

    await input.trigger('compositionstart')
    el.value = 'ni'
    await input.trigger('input')
    expect(onUpdate).not.toHaveBeenCalled()

    el.value = '你'
    await input.trigger('compositionend')
    expect(onUpdate).toHaveBeenLastCalledWith('你')
  })

  it('属性：disabled / readonly / invalid / required → 原生属性与 data-* / aria-*', () => {
    const wrapper = mount(InputRoot, {
      props: { disabled: true, readonly: true, invalid: true, required: true }
    })
    const input = wrapper.find('input')
    expect(input.attributes('disabled')).toBeDefined()
    expect(input.attributes('readonly')).toBeDefined()
    expect(input.attributes('required')).toBeDefined()
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('data-disabled')).toBeDefined()
    expect(input.attributes('data-invalid')).toBeDefined()
    expect(input.attributes('data-readonly')).toBeDefined()
  })

  it('FormField 上下文：自动接上 id / aria-describedby / aria-invalid / required / disabled', () => {
    const wrapper = mount({
      render: () =>
        h(Field({ invalid: true, required: true, disabled: true }), null, {
          default: () => h(InputRoot)
        })
    })
    const input = wrapper.find('input')
    expect(input.attributes('id')).toBe('field-1')
    expect(input.attributes('aria-describedby')).toBe('field-1-description field-1-error')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('required')).toBeDefined()
    expect(input.attributes('disabled')).toBeDefined()
  })

  it('显式 props 优先于 FormField 上下文', () => {
    const wrapper = mount({
      render: () =>
        h(Field({ invalid: true }), null, {
          default: () => h(InputRoot, { id: 'custom-id', invalid: false })
        })
    })
    const input = wrapper.find('input')
    expect(input.attributes('id')).toBe('custom-id')
    expect(input.attributes('aria-invalid')).toBeUndefined()
  })
})
