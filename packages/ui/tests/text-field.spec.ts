import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtTextField } from '../src'

const axeRules = { rules: { region: { enabled: false } } }
const requiredRule = (value: unknown) => (value ? true : '必填')

function styleOf(wrapper: ReturnType<typeof mount>): string {
  return wrapper.attributes('style') ?? ''
}

describe('VtTextField（Vuetify 语义）', () => {
  it('label / placeholder / 原生属性：label for 指向 input，v-model 正常 emit', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtTextField, {
      props: { label: '邮箱', placeholder: 'name@example.com', 'onUpdate:modelValue': onUpdate },
      attrs: { type: 'email', name: 'email', autocomplete: 'email' }
    })
    const input = wrapper.find('input')
    const id = input.attributes('id')
    expect(id).toBeTruthy()
    expect(wrapper.find('label.vt-text-field__label').attributes('for')).toBe(id)
    expect(wrapper.find('label.vt-text-field__label').text()).toBe('邮箱')
    expect(input.attributes('placeholder')).toBe('name@example.com')
    expect(input.attributes('type')).toBe('email')
    expect(input.attributes('name')).toBe('email')
    expect(input.attributes('autocomplete')).toBe('email')

    await input.setValue('a@b.com')
    expect(onUpdate).toHaveBeenLastCalledWith('a@b.com')
  })

  it('非受控 defaultValue 驱动输入与激活态', async () => {
    const wrapper = mount(VtTextField, { props: { defaultValue: '旧值' } })
    const root = wrapper.find('.vt-text-field')
    const input = wrapper.find('input')
    expect((input.element as HTMLInputElement).value).toBe('旧值')
    expect(root.attributes('data-dirty')).toBeDefined()
    expect(root.attributes('data-active')).toBeDefined()

    await input.setValue('新值')
    expect((input.element as HTMLInputElement).value).toBe('新值')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['新值'])
  })

  it('variant / density / color 输出到 data-* 与内联强调色变量', () => {
    for (const variant of ['outlined', 'underlined', 'plain', 'solo', 'filled'] as const) {
      const wrapper = mount(VtTextField, { props: { variant } })
      expect(wrapper.find('.vt-text-field').attributes('data-variant')).toBe(variant)
    }
    for (const density of ['default', 'comfortable', 'compact'] as const) {
      const wrapper = mount(VtTextField, { props: { density } })
      expect(wrapper.find('.vt-text-field').attributes('data-density')).toBe(density)
    }

    const semantic = mount(VtTextField, { props: { color: 'success' } })
    expect(semantic.find('.vt-text-field').attributes('data-color')).toBe('success')

    const custom = mount(VtTextField, { props: { color: '#123456' } })
    const root = custom.find('.vt-text-field')
    expect(root.attributes('data-color')).toBeUndefined()
    expect((root.element as HTMLElement).style.getPropertyValue('--vt-text-field-accent')).toBe(
      '#123456'
    )
  })

  it('label 浮起与聚焦事件：聚焦 / 非空 / 强制激活 / 日期类型均会 active', async () => {
    const wrapper = mount(VtTextField, { props: { label: '名称' } })
    const root = wrapper.find('.vt-text-field')
    expect(root.attributes('data-has-label')).toBeDefined()
    expect(root.attributes('data-active')).toBeUndefined()
    expect(root.attributes('data-focused')).toBeUndefined()

    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(root.attributes('data-focused')).toBeDefined()
    expect(root.attributes('data-active')).toBeDefined()
    expect(wrapper.emitted('update:focused')?.at(-1)).toEqual([true])

    await input.trigger('blur')
    expect(root.attributes('data-focused')).toBeUndefined()
    expect(root.attributes('data-active')).toBeUndefined()
    expect(wrapper.emitted('update:focused')?.at(-1)).toEqual([false])

    expect(
      mount(VtTextField, { props: { label: '名称', persistentPlaceholder: true } })
        .find('.vt-text-field')
        .attributes('data-active')
    ).toBeDefined()
    expect(
      mount(VtTextField, { props: { label: '名称', active: true } })
        .find('.vt-text-field')
        .attributes('data-active')
    ).toBeDefined()
    expect(
      mount(VtTextField, { props: { label: '日期', type: 'date' } })
        .find('.vt-text-field')
        .attributes('data-active')
    ).toBeDefined()
  })

  it('点击字段区域聚焦 input，并触发 mousedown:control / click:control', async () => {
    const wrapper = mount(VtTextField, { props: { label: '名称' }, attachTo: document.body })
    const field = wrapper.find('.vt-text-field__field')
    const input = wrapper.find('input')

    await field.trigger('mousedown')
    expect(document.activeElement).toBe(input.element)
    expect(wrapper.emitted('mousedown:control')).toHaveLength(1)
    expect(wrapper.find('.vt-text-field').attributes('data-focused')).toBeDefined()

    await field.trigger('click')
    expect(wrapper.emitted('click:control')).toHaveLength(1)
    wrapper.unmount()
  })

  it('prepend / append / prepend-inner / append-inner 图标、插槽与点击回调', async () => {
    const onClickPrepend = vi.fn()
    const onClickAppendInner = vi.fn()
    const wrapper = mount(VtTextField, {
      props: {
        prependIcon: 'tabler-user',
        appendIcon: 'tabler-chevron-down',
        prependInnerIcon: 'tabler-search',
        appendInnerIcon: 'tabler-x',
        'onClick:prepend': onClickPrepend,
        'onClick:appendInner': onClickAppendInner
      },
      slots: {
        prepend: ({ id }: { id: string }) => h('span', { class: 'prepend-slot' }, id.slice(0, 2)),
        'prepend-inner': ({ isFocused }: { isFocused: boolean }) =>
          h('span', { class: 'inner-slot' }, isFocused ? 'focused' : 'idle'),
        'append-inner': () => h('span', { class: 'append-inner-slot' }, '@'),
        append: () => h('span', { class: 'append-slot' }, '尾部')
      }
    })
    expect(wrapper.find('.vt-text-field__prepend .prepend-slot').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__prepend .vt-icon').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__append .vt-icon').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__append .append-slot').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__prepend-inner .vt-icon').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__append-inner .vt-icon').exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__prepend-inner .inner-slot').text()).toBe('idle')

    await wrapper.find('input').trigger('focus')
    expect(wrapper.find('.vt-text-field__prepend-inner .inner-slot').text()).toBe('focused')

    await wrapper.find('.vt-text-field__prepend .vt-icon').trigger('click')
    expect(onClickPrepend).toHaveBeenCalledTimes(1)
    await wrapper.find('.vt-text-field__append-inner .vt-icon').trigger('click')
    expect(onClickAppendInner).toHaveBeenCalledTimes(1)
  })

  it('clearable：点击清空为 null 并回调 onClick:clear，清空后隐藏', async () => {
    const onClickClear = vi.fn()
    const wrapper = mount(VtTextField, {
      props: { defaultValue: 'abc', clearable: true, 'onClick:clear': onClickClear }
    })
    const clear = wrapper.find('.vt-text-field__clearable')
    expect(clear.exists()).toBe(true)
    expect(styleOf(clear)).not.toContain('display: none')

    await clear.find('.vt-icon').trigger('click')
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(onClickClear).toHaveBeenCalledTimes(1)
    expect(styleOf(wrapper.find('.vt-text-field__clearable'))).toContain('display: none')
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
    expect(wrapper.find('.vt-text-field').attributes('data-dirty')).toBeUndefined()
  })

  it('clearable：键盘 Enter 可清空；自定义 clear 插槽拿到 props.onClick', async () => {
    const keyboardClear = vi.fn()
    const keyboard = mount(VtTextField, {
      props: { defaultValue: 'abc', clearable: true, 'onClick:clear': keyboardClear }
    })
    await keyboard.find('.vt-text-field__clearable .vt-icon').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(keyboard.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(keyboardClear).toHaveBeenCalledTimes(1)

    const slotClick = vi.fn()
    const slot = mount(VtTextField, {
      props: { defaultValue: 'abc', clearable: true },
      slots: {
        clear: (scope: { props: { onClick: (e: Event) => void } }) =>
          h('button', { class: 'my-clear', onClick: scope.props.onClick }, '清除')
      }
    })
    await slot.find('.my-clear').trigger('click')
    await flushPromises()
    expect(slot.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(slotClick).not.toHaveBeenCalled()
  })

  it('hint：聚焦显示，persistent-hint 常显，messages 常显；错误优先于 hint', async () => {
    const wrapper = mount(VtTextField, { props: { hint: '请输入名称' } })
    expect(wrapper.find('.vt-text-field__messages').exists()).toBe(false)
    await wrapper.find('input').trigger('focus')
    expect(wrapper.find('.vt-text-field__messages').text()).toBe('请输入名称')
    await wrapper.find('input').trigger('blur')
    expect(wrapper.find('.vt-text-field__messages').exists()).toBe(false)

    const persistent = mount(VtTextField, { props: { hint: '常驻提示', persistentHint: true } })
    expect(persistent.find('.vt-text-field__messages').text()).toBe('常驻提示')

    const withMessages = mount(VtTextField, {
      props: { messages: ['第一条', '第二条'] }
    })
    expect(withMessages.findAll('.vt-text-field__message').map((item) => item.text())).toEqual([
      '第一条',
      '第二条'
    ])

    const withError = mount(VtTextField, {
      props: { hint: '提示', persistentHint: true, errorMessages: '服务端错误' }
    })
    expect(withError.find('.vt-text-field__messages').text()).toBe('服务端错误')
    expect(withError.find('.vt-text-field').attributes('data-invalid')).toBeDefined()
    expect(withError.find('input').attributes('aria-invalid')).toBe('true')
  })

  it('custom message 插槽与 details 插槽、hide-details true / auto', () => {
    const custom = mount(VtTextField, {
      props: { messages: ['提示'] },
      slots: { message: ({ message }: { message: string }) => h('strong', null, `!${message}`) }
    })
    expect(custom.find('.vt-text-field__message').text()).toBe('!提示')

    const detailsSlot = mount(VtTextField, {
      slots: {
        details: ({ messagesId }: { messagesId: string }) =>
          h('span', { class: 'custom-details' }, messagesId)
      }
    })
    expect(detailsSlot.find('.custom-details').exists()).toBe(true)

    const hidden = mount(VtTextField, {
      props: { hint: '不显示', persistentHint: true, hideDetails: true, counter: true }
    })
    expect(hidden.find('.vt-text-field__details').exists()).toBe(false)

    const autoEmpty = mount(VtTextField, { props: { hideDetails: 'auto' } })
    expect(autoEmpty.find('.vt-text-field__details').exists()).toBe(false)

    const autoCounter = mount(VtTextField, {
      props: { hideDetails: 'auto', counter: true, defaultValue: 'a' }
    })
    expect(autoCounter.find('.vt-text-field__details').exists()).toBe(true)

    const autoMessages = mount(VtTextField, {
      props: { hideDetails: 'auto', messages: '提示' }
    })
    expect(autoMessages.find('.vt-text-field__details').exists()).toBe(true)
  })

  it('counter / maxlength：跟随聚焦显示，支持上限、超限、自定义值 / 插槽', async () => {
    const wrapper = mount(VtTextField, {
      props: { counter: true, maxlength: 5, defaultValue: 'abc' },
      attachTo: document.body
    })
    expect(wrapper.find('input').attributes('maxlength')).toBe('5')
    const counter = wrapper.find('.vt-text-field__counter')
    expect(styleOf(counter)).toContain('display: none')
    await wrapper.find('input').trigger('focus')
    expect(styleOf(counter)).not.toContain('display: none')
    expect(counter.text()).toBe('3 / 5')
    expect(counter.attributes('data-over')).toBeUndefined()

    const over = mount(VtTextField, {
      props: { counter: true, maxlength: 5, defaultValue: '123456' }
    })
    await over.find('input').trigger('focus')
    expect(over.find('.vt-text-field__counter').text()).toBe('6 / 5')
    expect(over.find('.vt-text-field__counter').attributes('data-over')).toBeDefined()

    const disabledOver = mount(VtTextField, {
      props: { counter: true, maxlength: 5, defaultValue: '123456', disabled: true }
    })
    expect(disabledOver.find('.vt-text-field__counter').attributes('data-over')).toBeUndefined()

    const numeric = mount(VtTextField, {
      props: { counter: 10, defaultValue: 'abc', persistentCounter: true }
    })
    expect(numeric.find('.vt-text-field__counter').text()).toBe('3 / 10')
    expect(styleOf(numeric.find('.vt-text-field__counter'))).not.toContain('display: none')

    const customValue = mount(VtTextField, {
      props: { counter: 10, counterValue: 42, persistentCounter: true }
    })
    expect(customValue.find('.vt-text-field__counter').text()).toBe('42 / 10')

    const customSlot = mount(VtTextField, {
      props: {
        counter: 10,
        counterValue: (value: string | null) => (value ?? '').length * 2,
        defaultValue: 'ab'
      },
      slots: {
        counter: ({
          counter,
          max,
          value
        }: {
          counter: string
          max: string
          value: number | string
        }) => h('span', { class: 'my-counter' }, `${counter}|${max}|${value}`)
      }
    })
    await customSlot.find('input').trigger('focus')
    expect(customSlot.find('.my-counter').text()).toBe('4 / 10|10|4')
  })

  it('rules：挂载静默校验、失焦校验、输入变化校验、validateOn=blur / lazy 与 maxErrors', async () => {
    const base = mount(VtTextField, { props: { rules: [requiredRule] } })
    expect(base.find('.vt-text-field__messages').exists()).toBe(false)
    const input = base.find('input')
    await input.trigger('focus')
    await input.trigger('blur')
    await flushPromises()
    expect(base.find('.vt-text-field__messages').text()).toBe('必填')
    const id = input.attributes('id')
    expect(base.find('.vt-text-field').attributes('data-invalid')).toBeDefined()
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(`${id}-messages`)

    const live = mount(VtTextField, { props: { rules: [requiredRule] } })
    const liveInput = live.find('input')
    await liveInput.setValue('a')
    await flushPromises()
    expect(live.find('.vt-text-field__messages').exists()).toBe(false)
    await liveInput.setValue('')
    await flushPromises()
    expect(live.find('.vt-text-field__messages').text()).toBe('必填')

    const blurOnly = mount(VtTextField, {
      props: { rules: [requiredRule], validateOn: 'blur', defaultValue: 'x' }
    })
    await blurOnly.find('input').setValue('')
    await flushPromises()
    expect(blurOnly.find('.vt-text-field__messages').exists()).toBe(false)
    await blurOnly.find('input').trigger('blur')
    await flushPromises()
    expect(blurOnly.find('.vt-text-field__messages').text()).toBe('必填')

    const lazyRule = vi.fn(() => '总是失败')
    const lazy = mount(VtTextField, { props: { rules: [lazyRule], validateOn: 'lazy' } })
    expect(lazyRule).not.toHaveBeenCalled()
    await lazy.find('input').setValue('a')
    await flushPromises()
    expect(lazyRule).toHaveBeenCalled()
    expect(lazy.find('.vt-text-field__messages').text()).toBe('总是失败')

    const multi = mount(VtTextField, {
      props: {
        rules: [() => '错误一', () => '错误二'],
        maxErrors: 2,
        defaultValue: 'x'
      }
    })
    await multi.find('input').trigger('focus')
    await multi.find('input').trigger('blur')
    await flushPromises()
    expect(multi.findAll('.vt-text-field__message').map((item) => item.text())).toEqual([
      '错误一',
      '错误二'
    ])

    const single = mount(VtTextField, {
      props: { rules: [() => '错误一', () => '错误二'], defaultValue: 'x' }
    })
    await single.find('input').trigger('blur')
    await flushPromises()
    expect(single.findAll('.vt-text-field__message')).toHaveLength(1)
  })

  it('error 显式状态与 validate / resetValidation / reset 暴露方法', async () => {
    const explicitError = mount(VtTextField, { props: { error: true } })
    expect(explicitError.find('.vt-text-field').attributes('data-invalid')).toBeDefined()
    expect(explicitError.find('input').attributes('aria-invalid')).toBe('true')
    expect(explicitError.find('.vt-text-field__messages').exists()).toBe(false)

    const explicitFalse = mount(VtTextField, { props: { error: false } })
    expect(explicitFalse.find('.vt-text-field').attributes('data-invalid')).toBeUndefined()

    const wrapper = mount(VtTextField, {
      props: { rules: [requiredRule], defaultValue: '' }
    })
    const vm = wrapper.vm as unknown as {
      validate: () => Promise<string[]>
      resetValidation: () => Promise<void>
      reset: () => Promise<void>
    }
    expect(await vm.validate()).toEqual(['必填'])
    await flushPromises()
    expect(wrapper.find('.vt-text-field__messages').text()).toBe('必填')
    expect(wrapper.find('.vt-text-field').attributes('data-invalid')).toBeDefined()

    await vm.resetValidation()
    await flushPromises()
    expect(wrapper.find('.vt-text-field__messages').exists()).toBe(false)
    expect(wrapper.find('.vt-text-field').attributes('data-invalid')).toBeUndefined()

    await vm.validate()
    await vm.reset()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(wrapper.find('.vt-text-field__messages').exists()).toBe(false)
    expect(wrapper.find('.vt-text-field').attributes('data-invalid')).toBeUndefined()
  })

  it('readonly / disabled / required 与未传状态的钩子', async () => {
    const wrapper = mount(VtTextField, {
      props: { readonly: true, disabled: true, required: true },
      attrs: { name: 'username' }
    })
    const root = wrapper.find('.vt-text-field')
    const input = wrapper.find('input')
    expect(root.attributes('data-readonly')).toBeDefined()
    expect(root.attributes('data-disabled')).toBeDefined()
    expect(input.attributes('readonly')).toBeDefined()
    expect(input.attributes('disabled')).toBeDefined()
    expect(input.attributes('required')).toBeDefined()
    expect(input.attributes('name')).toBe('username')

    const plain = mount(VtTextField)
    expect(plain.find('.vt-text-field').attributes('data-readonly')).toBeUndefined()
    expect(plain.find('.vt-text-field').attributes('data-disabled')).toBeUndefined()
    expect(plain.find('input').attributes('required')).toBeUndefined()
  })

  it('custom default 插槽替换输入控件并获得 id / 焦点辅助', async () => {
    const wrapper = mount(VtTextField, {
      props: { label: '自定义', defaultValue: 'abc' },
      slots: {
        default: (scope: {
          props: { id: string; class: string; 'aria-describedby'?: string }
          focus: () => void
          blur: () => void
        }) =>
          h('input', {
            class: 'custom-input',
            id: scope.props.id,
            value: 'custom',
            onFocus: scope.focus,
            onBlur: scope.blur
          })
      }
    })
    const customInput = wrapper.find('input.custom-input')
    expect(customInput.exists()).toBe(true)
    expect(wrapper.find('label').attributes('for')).toBe(customInput.attributes('id'))
    await customInput.trigger('focus')
    expect(wrapper.find('.vt-text-field').attributes('data-focused')).toBeDefined()
    await customInput.trigger('blur')
    expect(wrapper.find('.vt-text-field').attributes('data-focused')).toBeUndefined()
  })
})

describe('VtTextField axe 无障碍检查', () => {
  it('label + prepend / append / clearable / counter / hint', async () => {
    const wrapper = mount(VtTextField, {
      props: {
        label: '邮箱',
        prependInnerIcon: 'tabler-mail',
        appendInnerIcon: 'tabler-chevron-down',
        clearable: true,
        counter: true,
        hint: '用于接收通知',
        defaultValue: 'a@b.com'
      },
      attachTo: document.body
    })
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })
})
