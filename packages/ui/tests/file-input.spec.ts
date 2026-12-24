import { describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { VtFileInput, VtForm, VtFormField } from '../src'

function setFiles(wrapper: ReturnType<typeof mount>, files: File[]) {
  const input = wrapper.find('input[type="file"]')
  Object.defineProperty(input.element, 'files', { configurable: true, value: files })
  return input.trigger('change')
}

describe('VtFileInput（Vuetify 语义）', () => {
  it('accept / multiple / name 透传；单选发出 File，多选以 chips 显示文件名', async () => {
    const first = new File(['a'], 'report.pdf', { type: 'application/pdf' })
    const second = new File(['b'], 'notes.txt', { type: 'text/plain' })
    const single = mount(VtFileInput, {
      props: { accept: '.pdf,application/pdf', name: 'attachment' }
    })
    const singleInput = single.find('input[type="file"]')
    expect(singleInput.attributes('accept')).toBe('.pdf,application/pdf')
    expect(singleInput.attributes('name')).toBe('attachment')
    expect(singleInput.attributes('multiple')).toBeUndefined()
    await setFiles(single, [first])
    expect(single.emitted('update:modelValue')?.at(-1)).toEqual([first])
    expect(single.find('.vt-file-input__selection-text').text()).toBe('report.pdf')

    const multiple = mount(VtFileInput, { props: { multiple: true, chips: true } })
    expect(multiple.find('input').attributes('multiple')).toBeDefined()
    await setFiles(multiple, [first, second])
    expect(multiple.emitted('update:modelValue')?.at(-1)).toEqual([[first, second]])
    expect(multiple.findAll('.vt-file-input__chip').map((chip) => chip.text())).toEqual([
      'report.pdf',
      'notes.txt'
    ])
  })

  it('前置图标打开文件选择器并触发点击回调', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VtFileInput, { props: { 'onClick:prepend': onClick } })
    const input = wrapper.find('input[type="file"]').element as HTMLInputElement
    const click = vi.spyOn(input, 'click')
    await wrapper.find('.vt-text-field__prepend .vt-icon').trigger('click')
    expect(click).toHaveBeenCalledOnce()
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('clearable 默认开启，清空为 null；disabled / readonly 不显示清空按钮', async () => {
    const file = new File(['a'], 'report.pdf')
    const onClickClear = vi.fn()
    const wrapper = mount(VtFileInput, {
      props: { 'onClick:clear': onClickClear }
    })
    await setFiles(wrapper, [file])
    const clear = wrapper.find('.vt-text-field__clearable')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(wrapper.find('.vt-file-input__selection-text').exists()).toBe(false)
    expect(onClickClear).toHaveBeenCalledOnce()

    expect(
      mount(VtFileInput, { props: { disabled: true } })
        .find('.vt-text-field__clearable')
        .exists()
    ).toBe(false)
    expect(
      mount(VtFileInput, { props: { readonly: true } })
        .find('.vt-text-field__clearable')
        .exists()
    ).toBe(false)
  })

  it('VtForm / VtFormField 校验接收 File[]，reset 清空已选文件', async () => {
    const selected = ref<File | null>(null)
    const form = mount(VtForm, {
      slots: {
        default: () =>
          h(VtFormField, { id: 'attachment', label: '附件' }, () =>
            h(VtFileInput, {
              modelValue: selected.value,
              'onUpdate:modelValue': (value: File | File[] | null) => {
                selected.value = Array.isArray(value) ? (value[0] ?? null) : value
              },
              rules: [(value) => (Array.isArray(value) && value.length > 0) || '请选择文件']
            })
          )
      }
    })

    expect(await form.vm.validate()).toEqual({
      valid: false,
      errors: [{ id: 'attachment', errorMessages: ['请选择文件'] }]
    })
    expect(form.find('.vt-field__error').text()).toBe('请选择文件')

    const file = new File(['a'], 'report.pdf')
    await setFiles(form, [file])
    await nextTick()
    expect(await form.vm.validate()).toEqual({ valid: true, errors: [] })
    await form.vm.reset()
    await flushPromises()
    expect(selected.value).toBeNull()
    expect(form.find('.vt-file-input__selection-text').exists()).toBe(false)
  })
})
