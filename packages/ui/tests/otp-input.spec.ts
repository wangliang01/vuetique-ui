import { describe, expect, it, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtForm, VtFormField, VtOtpInput } from '../src'

const axeRules = { rules: { region: { enabled: false } } }
const requiredRule = (value: unknown) => String(value).length === 4 || '请输入 4 位验证码'

function cells(wrapper: ReturnType<typeof mount>) {
  return wrapper.findAll('input.vt-otp-input__input')
}

/** 派发一个带剪贴板内容的 paste 事件 */
function paste(text: string): Event {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: (type: string) => (type === 'Text' ? text : '') }
  })
  return event
}

describe('VtOtpInput（Vuetify 语义）', () => {
  it('默认渲染 length 个输入格，aria-label 顺序与隐藏域值', () => {
    const wrapper = mount(VtOtpInput, { props: { length: 4 } })
    const list = cells(wrapper)

    expect(list).toHaveLength(4)
    expect(list[0].attributes('aria-label')).toBe('验证码 1')
    expect(list[3].attributes('aria-label')).toBe('验证码 4')
    expect(list[0].attributes('maxlength')).toBe('1')
    expect(list[0].attributes('autocomplete')).toBe('one-time-code')
    expect(list[0].attributes('inputmode')).toBe('numeric')
    expect(list[0].attributes('type')).toBe('text')
    expect(wrapper.find('input.vt-otp-input__hidden').element.value).toBe('')
  })

  it('输入数字推进焦点并同步 v-model', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 3 }, attachTo: document.body })
    const list = cells(wrapper)

    await list[0].setValue('1')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1'])
    expect(document.activeElement).toBe(list[1].element)

    await list[1].setValue('3')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['13'])
    expect(document.activeElement).toBe(list[2].element)
  })

  it('type=number 拒绝非数字字符', async () => {
    const wrapper = mount(VtOtpInput, { props: { type: 'number' } })
    const cell = cells(wrapper)[0]

    await cell.setValue('a')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect((cell.element as HTMLInputElement).value).toBe('')
  })

  it('type=text 允许任意字符', async () => {
    const wrapper = mount(VtOtpInput, { props: { type: 'text' } })
    const cell = cells(wrapper)[0]

    await cell.setValue('a')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['a'])
    expect(cell.attributes('inputmode')).toBe('text')
  })

  it('Backspace 清空当前格并回到上一格，Delete 只清空当前格', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 3 }, attachTo: document.body })
    const list = cells(wrapper)

    await list[0].setValue('1')
    await list[1].setValue('2')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12'])
    // 输入后焦点前进到下一格
    expect(document.activeElement).toBe(list[2].element)

    // 回到第 2 格退格：清空当前格并回退一格
    ;(list[1].element as HTMLInputElement).focus()
    await list[1].trigger('keydown', { key: 'Backspace' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1'])
    expect(document.activeElement).toBe(list[0].element)

    // Delete：只清空当前格，不移动焦点
    ;(list[1].element as HTMLInputElement).focus()
    const emitCount = wrapper.emitted('update:modelValue')?.length ?? 0
    await list[1].trigger('keydown', { key: 'Delete' })
    expect(wrapper.emitted('update:modelValue')?.length).toBe(emitCount)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1'])
    expect(document.activeElement).toBe(list[1].element)
  })

  it('方向键在格子间移动焦点，首尾循环', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 3 }, attachTo: document.body })
    const list = cells(wrapper)

    await list[1].trigger('focus')
    await list[1].trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(list[0].element)

    await list[0].trigger('keydown', { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(list[2].element)

    await list[2].trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(list[0].element)
  })

  it('粘贴整段验证码填满所有格子并触发完成事件', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 4 } })
    const list = cells(wrapper)

    await list[0].element.dispatchEvent(paste('1234'))
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1234'])
    expect(wrapper.emitted('finish')?.at(-1)).toEqual(['1234'])
    expect(list.map((cell) => (cell.element as HTMLInputElement).value)).toEqual([
      '1',
      '2',
      '3',
      '4'
    ])
  })

  it('粘贴非数字内容被忽略', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 4 } })
    const list = cells(wrapper)

    await list[0].element.dispatchEvent(paste('12a4'))
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('填满后触发完成事件，修改已填内容会再次触发', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 2 } })
    const list = cells(wrapper)

    await list[0].setValue('1')
    expect(wrapper.emitted('finish')).toBeUndefined()

    await list[1].setValue('2')
    expect(wrapper.emitted('finish')?.at(-1)).toEqual(['12'])
  })

  it('短信自动填充一次填入整段验证码', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 4 }, attachTo: document.body })
    const list = cells(wrapper)

    await list[0].setValue('1234')
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1234'])
    expect(wrapper.emitted('finish')?.at(-1)).toEqual(['1234'])
    expect(list.map((cell) => (cell.element as HTMLInputElement).value)).toEqual([
      '1',
      '2',
      '3',
      '4'
    ])
  })

  it('length 变化时增删格子', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 2 } })
    expect(cells(wrapper)).toHaveLength(2)

    await wrapper.setProps({ length: 4 })
    expect(cells(wrapper)).toHaveLength(4)
  })

  it('length 缩短时把多出的验证码同步回外部', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 4 } })
    await cells(wrapper)[0].setValue('1')
    await cells(wrapper)[1].setValue('2')

    await wrapper.setProps({ length: 2 })
    expect(cells(wrapper)).toHaveLength(2)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12'])
  })

  it('外部写入 modelValue 时同步到各格', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 4, modelValue: '' } })

    await wrapper.setProps({ modelValue: '2468' })
    expect(cells(wrapper).map((cell) => (cell.element as HTMLInputElement).value)).toEqual([
      '2',
      '4',
      '6',
      '8'
    ])
    expect(wrapper.find('input.vt-otp-input__hidden').element.value).toBe('2468')
  })

  it('外部把 modelValue 改回上次输入的值时仍会同步', async () => {
    const code = ref('')
    const wrapper = mount({
      components: { VtOtpInput },
      setup: () => ({ code }),
      template: '<VtOtpInput v-model="code" :length="4" />'
    })
    await cells(wrapper)[0].setValue('1')
    await cells(wrapper)[1].setValue('2')
    expect(code.value).toBe('12')

    // 父级清空后恢复草稿：'12' 恰是本组件上次 emit 过的值
    code.value = ''
    await nextTick()
    expect(cells(wrapper).map((cell) => (cell.element as HTMLInputElement).value)).toEqual([
      '',
      '',
      '',
      ''
    ])

    code.value = '12'
    await nextTick()
    expect(cells(wrapper).map((cell) => (cell.element as HTMLInputElement).value)).toEqual([
      '1',
      '2',
      '',
      ''
    ])
    expect(wrapper.find('input.vt-otp-input__hidden').element.value).toBe('12')
  })

  it('divider 在除第一格外渲染分隔符', () => {
    const wrapper = mount(VtOtpInput, { props: { length: 3, divider: '-' } })
    const dividers = wrapper.findAll('.vt-otp-input__divider')

    expect(dividers).toHaveLength(2)
    expect(dividers[0].text()).toBe('-')
    expect(wrapper.find('.vt-otp-input').classes()).toContain('vt-otp-input--divided')
  })

  it('masked 与 type=password 使用密码输入框', () => {
    const masked = mount(VtOtpInput, { props: { masked: true } })
    expect(cells(masked)[0].attributes('type')).toBe('password')

    const password = mount(VtOtpInput, { props: { type: 'password' } })
    expect(cells(password)[0].attributes('type')).toBe('password')
    expect(cells(password)[0].attributes('inputmode')).toBe('text')
  })

  it('disabled 时所有格子禁用', () => {
    const wrapper = mount(VtOtpInput, { props: { disabled: true } })
    expect(wrapper.find('.vt-otp-input').attributes('data-disabled')).toBeDefined()
    for (const cell of cells(wrapper)) {
      expect(cell.attributes('disabled')).toBeDefined()
    }
  })

  it('focusAll 时聚焦后所有格子高亮', async () => {
    const wrapper = mount(VtOtpInput, { props: { focusAll: true } })
    await cells(wrapper)[0].trigger('focus')

    const fields = wrapper.findAll('.vt-otp-input__field')
    expect(fields).toHaveLength(6)
    for (const field of fields) {
      expect(field.attributes('data-focused')).toBeDefined()
    }
  })

  it('variant / density / color 输出到 data-*', () => {
    const wrapper = mount(VtOtpInput, {
      props: { variant: 'filled', density: 'compact', color: 'success' }
    })
    const root = wrapper.find('.vt-otp-input')

    expect(root.attributes('data-variant')).toBe('filled')
    expect(root.attributes('data-density')).toBe('compact')
    expect(root.attributes('data-color')).toBe('success')
  })

  it('聚焦 / 失焦触发 update:focused，暴露 focus() / blur()', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 2 }, attachTo: document.body })
    const list = cells(wrapper)

    await list[0].trigger('focus')
    expect(wrapper.emitted('update:focused')?.at(-1)).toEqual([true])

    ;(wrapper.vm as unknown as { focus: () => void }).focus()
    expect(document.activeElement).toBe(list[0].element)

    ;(wrapper.vm as unknown as { blur: () => void }).blur()
    expect(wrapper.emitted('update:focused')?.at(-1)).toEqual([false])
  })

  it('validateOn="blur" 时失焦才校验并展示错误', async () => {
    const wrapper = mount(VtOtpInput, {
      props: { length: 4, rules: [requiredRule], validateOn: 'blur' },
      attachTo: document.body
    })

    await cells(wrapper)[0].setValue('1')
    await flushPromises()
    expect(wrapper.find('.vt-otp-input__message').exists()).toBe(false)

    ;(wrapper.vm as unknown as { blur: () => void }).blur()
    await flushPromises()
    expect(wrapper.find('.vt-otp-input__message').text()).toBe('请输入 4 位验证码')
  })

  it('reset() 清空所有格子', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 2 } })
    await cells(wrapper)[0].setValue('1')

    ;(wrapper.vm as unknown as { reset: () => void }).reset()
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(cells(wrapper).map((cell) => (cell.element as HTMLInputElement).value)).toEqual(['', ''])
  })

  it('rules 校验失败展示错误信息', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 4, rules: [requiredRule] } })

    await cells(wrapper)[0].setValue('1')
    await flushPromises()

    expect(wrapper.find('.vt-otp-input__message').text()).toBe('请输入 4 位验证码')
    expect(wrapper.find('.vt-otp-input').attributes('data-invalid')).toBeDefined()
  })

  it('errorMessages 直接展示错误信息', () => {
    const wrapper = mount(VtOtpInput, { props: { errorMessages: '验证码已失效' } })

    expect(wrapper.find('.vt-otp-input__message').text()).toBe('验证码已失效')
    expect(wrapper.find('.vt-otp-input').attributes('data-invalid')).toBeDefined()
  })

  it('VtForm 集成：validate() 收集错误，reset() 清空', async () => {
    const wrapper = mount(VtForm, {
      slots: {
        default: () => h(VtOtpInput, { length: 4, rules: [requiredRule] })
      }
    })
    const form = wrapper.vm as unknown as {
      validate: () => Promise<{ valid: boolean; errors: { errorMessages: string[] }[] }>
      reset: () => Promise<void>
    }

    const result = await form.validate()
    expect(result.valid).toBe(false)
    expect(result.errors[0].errorMessages).toEqual(['请输入 4 位验证码'])

    await form.reset()
    await flushPromises()
    expect(wrapper.find('.vt-otp-input__message').exists()).toBe(false)
  })

  it('VtFormField 集成：错误交给外层字段展示', async () => {
    const wrapper = mount(VtFormField, {
      props: { label: '验证码' },
      slots: {
        default: () => h(VtOtpInput, { length: 4, rules: [requiredRule] })
      }
    })

    await cells(wrapper)[0].setValue('1')
    await flushPromises()

    expect(wrapper.find('.vt-field__error').text()).toBe('请输入 4 位验证码')
    expect(wrapper.find('.vt-otp-input__details').exists()).toBe(false)
  })

  it('错误态下每格输入框关联错误文案（aria-invalid / aria-describedby）', async () => {
    const wrapper = mount(VtOtpInput, {
      props: { length: 4, rules: [requiredRule] },
      attachTo: document.body
    })

    expect(cells(wrapper)[0].attributes('aria-invalid')).toBeUndefined()
    expect(cells(wrapper)[0].attributes('aria-describedby')).toBeUndefined()

    await cells(wrapper)[0].setValue('1')
    await flushPromises()

    for (const cell of cells(wrapper)) {
      expect(cell.attributes('aria-invalid')).toBe('true')
    }
    const describedBy = cells(wrapper)[0].attributes('aria-describedby') ?? ''
    expect(describedBy).not.toBe('')
    for (const id of describedBy.split(' ')) {
      expect(document.getElementById(id)?.textContent?.trim()).toBe('请输入 4 位验证码')
    }
  })

  it('VtFormField 内错误与提示通过 aria-describedby 关联到输入框', async () => {
    const wrapper = mount(VtFormField, {
      props: { label: '验证码', hint: '查看短信' },
      slots: {
        default: () => h(VtOtpInput, { length: 4, rules: [requiredRule] })
      },
      attachTo: document.body
    })

    await cells(wrapper)[0].setValue('1')
    await flushPromises()

    const cell = cells(wrapper)[0]
    expect(cell.attributes('aria-invalid')).toBe('true')
    const ids = (cell.attributes('aria-describedby') ?? '').split(' ').filter(Boolean)
    const texts = ids.map((id) => document.getElementById(id)?.textContent?.trim())
    expect(texts).toContain('查看短信')
    expect(texts).toContain('请输入 4 位验证码')
  })

  it('loading 时展示加载指示', () => {
    const wrapper = mount(VtOtpInput, { props: { loading: true } })

    expect(wrapper.find('.vt-otp-input').attributes('data-loading')).toBeDefined()
    expect(wrapper.find('.vt-otp-input__loader').exists()).toBe(true)
  })

  it('name 等原生属性落在隐藏域上', () => {
    const wrapper = mount(VtOtpInput, { attrs: { name: 'code' } })
    expect(wrapper.find('input.vt-otp-input__hidden').attributes('name')).toBe('code')
  })

  it('无障碍检查通过', async () => {
    const wrapper = mount(VtOtpInput, { props: { length: 3 } })
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
  })
})
