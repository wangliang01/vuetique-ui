import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { VtFormField, VtTextarea } from '../src'

const requiredRule = (value: unknown) => (value ? true : '必填')

describe('VtTextarea', () => {
  it('renders a native textarea with rows, label, attributes, and model updates', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtTextarea, {
      props: { label: '备注', rows: 3, 'onUpdate:modelValue': onUpdate },
      attrs: { name: 'note', autocomplete: 'off', placeholder: '请输入备注' }
    })
    const textarea = wrapper.find('textarea.vt-text-field__input')

    expect(textarea.exists()).toBe(true)
    expect(textarea.attributes('rows')).toBe('3')
    expect(textarea.attributes('name')).toBe('note')
    expect(textarea.attributes('autocomplete')).toBe('off')
    expect(textarea.attributes('placeholder')).toBe('请输入备注')
    expect(wrapper.find('label').attributes('for')).toBe(textarea.attributes('id'))

    await textarea.setValue('一段备注')
    expect(onUpdate).toHaveBeenLastCalledWith('一段备注')
  })

  it('respects noResize and forwards field slots, counter, and state', async () => {
    const wrapper = mount(VtTextarea, {
      props: { noResize: true, counter: true, maxlength: 20, defaultValue: '备注' },
      slots: {
        'append-inner': () => h('span', { class: 'append-slot' }, '尾部'),
        counter: ({ counter }: { counter: string }) =>
          h('span', { class: 'custom-counter' }, counter)
      }
    })
    const textarea = wrapper.find('textarea.vt-text-field__input')

    expect(wrapper.find('.vt-textarea--no-resize').exists()).toBe(true)
    expect(wrapper.find('.append-slot').text()).toBe('尾部')
    expect(wrapper.find('.custom-counter').text()).toBe('2 / 20')
    await textarea.trigger('focus')
    expect(wrapper.find('.custom-counter').isVisible()).toBe(true)
  })

  it('autoGrow measures content and clamps to rows / maxRows', async () => {
    const wrapper = mount(VtTextarea, { props: { autoGrow: true, rows: 2, maxRows: 4 } })
    const textarea = wrapper.find('textarea.vt-text-field__input')
    const sizer = wrapper.find('textarea.vt-textarea__sizer')

    expect(sizer.attributes('aria-hidden')).toBe('true')
    expect(sizer.attributes('readonly')).toBeDefined()
    await nextTick()
    expect(textarea.attributes('rows')).toBe('2')

    sizer.element.style.lineHeight = '20px'
    Object.defineProperty(sizer.element, 'scrollHeight', { configurable: true, value: 200 })
    await textarea.setValue('long text')
    await nextTick()
    await nextTick()

    expect(textarea.attributes('rows')).toBe('4')
    const reportedLineHeight = Number.parseFloat(getComputedStyle(sizer.element).lineHeight)
    const lineHeight =
      Number.isFinite(reportedLineHeight) && reportedLineHeight > 4 ? reportedLineHeight : 24
    expect((textarea.element as HTMLTextAreaElement).style.height).toBe(`${lineHeight * 4}px`)

    await wrapper.setProps({ maxRows: 2 })
    await nextTick()
    await nextTick()
    expect(textarea.attributes('rows')).toBe('2')
    // 未加载样式表时回落 默认主题的 default 密度字段高 48px（2 行 × 20px 之上）
    expect((textarea.element as HTMLTextAreaElement).style.height).toBe('48px')
  })

  it('runs field rules and integrates label, disabled, required, and errors with FormField', async () => {
    const wrapper = mount(VtFormField, {
      props: { id: 'description', label: '说明', hint: '最多填写一些内容', required: true },
      slots: {
        default: () => h(VtTextarea, { rules: [requiredRule], rows: 4 })
      }
    })
    const textarea = wrapper.find('textarea.vt-text-field__input')

    expect(textarea.attributes('id')).toBe('description')
    expect(wrapper.find('label').attributes('for')).toBe('description')
    expect(textarea.attributes('required')).toBeDefined()
    expect(textarea.attributes('aria-describedby')).toBe('description-description')

    await textarea.trigger('blur')
    await flushPromises()
    expect(wrapper.find('.vt-field__error').text()).toBe('必填')
    expect(textarea.attributes('aria-invalid')).toBe('true')
    expect(textarea.attributes('aria-describedby')).toBe(
      'description-description description-error'
    )

    const disabled = mount(VtFormField, {
      props: { label: '只读说明', disabled: true },
      slots: { default: () => h(VtTextarea) }
    })
    expect(disabled.find('textarea').attributes('disabled')).toBeDefined()
  })

  it('exposes field focus, validation, and reset methods', async () => {
    const wrapper = mount(VtTextarea, { props: { rules: [requiredRule] } })
    const vm = wrapper.vm as unknown as {
      validate: () => Promise<string[]>
      reset: () => Promise<void>
      inputRef: HTMLTextAreaElement
    }

    expect(vm.inputRef.tagName).toBe('TEXTAREA')
    expect(await vm.validate()).toEqual(['必填'])
    await vm.reset()
    await flushPromises()
    expect(wrapper.find('.vt-text-field__messages').exists()).toBe(false)
  })
})
