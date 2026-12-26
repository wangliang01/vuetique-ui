import { afterEach, describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtConfigProvider } from '@vuetique/core'
import { VtDateInput } from '../src'

const D = (year: number, month: number, day: number) => new Date(year, month - 1, day)

const mounted: VueWrapper[] = []
function track<T extends VueWrapper>(wrapper: T): T {
  mounted.push(wrapper)
  return wrapper
}
afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

function mountInput(props: Record<string, unknown> = {}) {
  return track(mount(VtDateInput, { props, attachTo: document.body }))
}

const fieldRoot = (wrapper: VueWrapper) => wrapper.find('.vt-text-field')
const inputValue = (wrapper: VueWrapper) =>
  (wrapper.find('input').element as HTMLInputElement).value
const menuContent = () => document.body.querySelector('.vt-date-input__menu') as HTMLElement | null

async function openMenu(wrapper: VueWrapper): Promise<HTMLElement> {
  await wrapper.find('.vt-text-field__field').trigger('click')
  await flushPromises()
  return menuContent()!
}

function clickInside(content: HTMLElement, selector: string): void {
  const target = content.querySelector(selector) as HTMLElement | null
  if (!target) throw new Error(`找不到元素：${selector}`)
  target.dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

describe('VtDateInput 显示与根元素', () => {
  it('默认结构：输入框、日历前置图标、默认占位文本', () => {
    const wrapper = mountInput()
    const root = wrapper.find('.vt-date-input')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('date-input')
    expect(root.attributes('data-open')).toBeUndefined()
    expect(root.attributes('data-disabled')).toBeUndefined()
    expect(root.attributes('data-readonly')).toBeUndefined()

    expect(fieldRoot(wrapper).exists()).toBe(true)
    expect(wrapper.find('.vt-text-field__prepend .vt-icon').exists()).toBe(true)
    expect(inputValue(wrapper)).toBe('')
    expect((wrapper.find('input').element as HTMLInputElement).placeholder).toBe('请选择日期')
    expect(menuContent()).toBeNull()
  })

  it('单选 / 多选 / 区间分别显示 keyboardDate、已选数量与起止日期', () => {
    const single = mountInput({ modelValue: D(2026, 12, 25) })
    expect(inputValue(single)).toBe('2026/12/25')

    const multiple = mountInput({
      modelValue: [D(2026, 12, 10), D(2026, 12, 12)],
      multiple: true
    })
    expect(inputValue(multiple)).toBe('已选 2 个')

    const range = mountInput({
      modelValue: [D(2026, 12, 10), D(2026, 12, 11), D(2026, 12, 13)],
      multiple: 'range'
    })
    expect(inputValue(range)).toBe('2026/12/10 - 2026/12/13')

    const stringModel = mountInput({ modelValue: '2026-01-05' })
    expect(inputValue(stringModel)).toBe('2026/01/05')
  })

  it('外部更新 modelValue 时同步显示文本', async () => {
    const wrapper = mountInput({ modelValue: D(2026, 12, 25) })
    await wrapper.setProps({ modelValue: D(2027, 1, 3) })
    expect(inputValue(wrapper)).toBe('2027/01/03')
    await wrapper.setProps({ modelValue: null })
    expect(inputValue(wrapper)).toBe('')
  })

  it('强调色透传给内部输入框；disabled / readonly 状态落到根元素', () => {
    const custom = mountInput({ color: 'rgb(10, 20, 30)' })
    expect(
      (custom.find('.vt-text-field').element as HTMLElement).style.getPropertyValue(
        '--vt-text-field-accent'
      )
    ).toBe('rgb(10, 20, 30)')

    const disabled = mountInput({ disabled: true })
    expect(disabled.find('.vt-date-input').attributes('data-disabled')).toBe('')
    expect((disabled.find('input').element as HTMLInputElement).disabled).toBe(true)

    const readonly = mountInput({ readonly: true })
    expect(readonly.find('.vt-date-input').attributes('data-readonly')).toBe('')
    expect((readonly.find('input').element as HTMLInputElement).readOnly).toBe(true)
  })
})

describe('VtDateInput 打开面板与草稿确认', () => {
  it('点击输入框区域打开面板；触发器带 aria-haspopup / aria-expanded', async () => {
    const wrapper = mountInput({ modelValue: D(2026, 12, 10) })
    await flushPromises()
    expect(fieldRoot(wrapper).attributes('aria-haspopup')).toBe('menu')
    expect(fieldRoot(wrapper).attributes('aria-expanded')).toBe('false')

    const content = await openMenu(wrapper)
    expect(content).not.toBeNull()
    expect(wrapper.find('.vt-date-input').attributes('data-open')).toBe('')
    expect(fieldRoot(wrapper).attributes('aria-expanded')).toBe('true')
    expect(content.querySelector('[data-vt-part="date-picker"]')).not.toBeNull()
    // VDateInput 默认 hideHeader
    expect(content.querySelector('[data-vt-part="date-picker-header"]')).toBeNull()
    expect(content.querySelector('[data-vt-part="date-picker-day"]')).not.toBeNull()
  })

  it('点击前置日历图标同样可以打开面板', async () => {
    const wrapper = mountInput({ displayValue: D(2026, 12, 1) })
    await wrapper.find('.vt-text-field__prepend .vt-icon').trigger('click')
    await flushPromises()
    expect(menuContent()).not.toBeNull()
  })

  it('草稿模式：选日期不写回，点「确定」后才 emit 并关闭', async () => {
    // 非受控：确认后内部值更新，显示文本随之同步
    const wrapper = mountInput({ displayValue: D(2026, 12, 1) })
    const content = await openMenu(wrapper)

    clickInside(content, '[data-iso="2026-12-20"]')
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(inputValue(wrapper)).toBe('')

    clickInside(content, '.vt-date-input__action-ok')
    await flushPromises()
    const emitted = wrapper.emitted('update:modelValue') as Date[][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0]![0]!.getTime()).toBe(D(2026, 12, 20).getTime())
    expect(inputValue(wrapper)).toBe('2026/12/20')
    expect(menuContent()).toBeNull()
    expect(wrapper.find('.vt-date-input').attributes('data-open')).toBeUndefined()
  })

  it('草稿模式：点「取消」丢弃改动；点外部同样丢弃草稿', async () => {
    const wrapper = mountInput({ modelValue: D(2026, 12, 10) })
    let content = await openMenu(wrapper)
    clickInside(content, '[data-iso="2026-12-20"]')
    await flushPromises()
    clickInside(content, '.vt-date-input__action-cancel')
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(menuContent()).toBeNull()
    expect(inputValue(wrapper)).toBe('2026/12/10')

    // 重新打开：草稿重置为当前值，再选另一天并点外部关闭
    content = await openMenu(wrapper)
    expect(content.querySelector('[data-iso="2026-12-10"]')?.getAttribute('data-selected')).toBe('')
    clickInside(content, '[data-iso="2026-12-22"]')
    await flushPromises()
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(menuContent()).toBeNull()
    expect(inputValue(wrapper)).toBe('2026/12/10')
  })

  it('hideActions：选中即写回，单选立即关闭面板', async () => {
    const wrapper = mountInput({ hideActions: true, displayValue: D(2026, 12, 1) })
    const content = await openMenu(wrapper)
    expect(content.querySelector('[data-vt-part="date-picker-actions"]')).toBeNull()
    clickInside(content, '[data-iso="2026-12-20"]')
    await flushPromises()

    const emitted = wrapper.emitted('update:modelValue') as Date[][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0]![0]!.getTime()).toBe(D(2026, 12, 20).getTime())
    expect(inputValue(wrapper)).toBe('2026/12/20')
    expect(menuContent()).toBeNull()
  })

  it('hideActions + multiple：选中写回但面板保持打开', async () => {
    const wrapper = mountInput({
      hideActions: true,
      multiple: true,
      displayValue: D(2026, 12, 1)
    })
    const content = await openMenu(wrapper)
    clickInside(content, '[data-iso="2026-12-20"]')
    await flushPromises()
    expect(menuContent()).not.toBeNull()
    expect((wrapper.emitted('update:modelValue') as Date[][][])[0]![0]!.length).toBe(1)
    expect(inputValue(wrapper)).toBe('已选 1 个')

    clickInside(content, '[data-iso="2026-12-22"]')
    await flushPromises()
    expect((wrapper.emitted('update:modelValue') as Date[][][])[1]![0]!.length).toBe(2)
    expect(inputValue(wrapper)).toBe('已选 2 个')
  })

  it('hideHeader 可关闭（显示选择器标题与头部）', async () => {
    const wrapper = mountInput({
      hideHeader: false,
      title: '预约日期',
      displayValue: D(2026, 12, 1)
    })
    const content = await openMenu(wrapper)
    expect(content.querySelector('[data-vt-part="date-picker-header"]')).not.toBeNull()
    expect(content.querySelector('[data-vt-part="date-picker-title"]')?.textContent?.trim()).toBe(
      '预约日期'
    )
  })
})

describe('VtDateInput 键盘输入与清空', () => {
  it('Enter：面板关闭时打开；面板打开时解析文本并写回', async () => {
    // 非受控：手输提交后内部值更新，显示文本规范化
    const wrapper = mountInput({ displayValue: D(2026, 12, 10) })
    await flushPromises()

    await wrapper.find('input').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    expect(menuContent()).not.toBeNull()

    await wrapper.find('input').setValue('2026-01-05')
    await wrapper.find('input').trigger('keydown', { key: 'Enter' })
    await flushPromises()

    const emitted = wrapper.emitted('update:modelValue') as Date[][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0]![0]!.getTime()).toBe(D(2026, 1, 5).getTime())
    expect(inputValue(wrapper)).toBe('2026/01/05')
    expect(menuContent()).toBeNull()
  })

  it('非法手输文本不会写回，显示恢复为当前值', async () => {
    const wrapper = mountInput({ modelValue: D(2026, 12, 10) })
    await wrapper.find('input').trigger('keydown', { key: 'Enter' })
    await flushPromises()
    await wrapper.find('input').setValue('2026-02-31')
    await wrapper.find('input').trigger('keydown', { key: 'Enter' })
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(inputValue(wrapper)).toBe('2026/12/10')
  })

  it('clearable：清空 emits null（多选为 []）并清空文本', async () => {
    const single = mountInput({ modelValue: D(2026, 12, 25), clearable: true })
    expect(inputValue(single)).toBe('2026/12/25')
    await single.find('.vt-text-field__clearable .vt-icon').trigger('click')
    await flushPromises()
    expect(single.emitted('update:modelValue')).toEqual([[null]])
    expect(inputValue(single)).toBe('')

    const multiple = mountInput({
      modelValue: [D(2026, 12, 10), D(2026, 12, 12)],
      multiple: true,
      clearable: true
    })
    await multiple.find('.vt-text-field__clearable .vt-icon').trigger('click')
    await flushPromises()
    expect(multiple.emitted('update:modelValue')).toEqual([[[]]])
  })
})

describe('VtDateInput disabled / readonly 与受控', () => {
  it('disabled / readonly 时不打开面板、不响应 Enter', async () => {
    for (const flag of ['disabled', 'readonly'] as const) {
      const wrapper = mountInput({ [flag]: true })
      await wrapper.find('.vt-text-field__field').trigger('click')
      await wrapper.find('.vt-text-field__prepend .vt-icon').trigger('click')
      await wrapper.find('input').trigger('keydown', { key: 'Enter' })
      await flushPromises()
      expect(menuContent()).toBeNull()
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    }
  })

  it('受控：确认后只 emit，不回写 prop 时显示保持不变', async () => {
    const wrapper = mountInput({ modelValue: D(2026, 12, 10) })
    const content = await openMenu(wrapper)
    clickInside(content, '[data-iso="2026-12-20"]')
    await flushPromises()
    clickInside(content, '.vt-date-input__action-ok')
    await flushPromises()

    expect((wrapper.emitted('update:modelValue') as Date[][])[0]![0]!.getTime()).toBe(
      D(2026, 12, 20).getTime()
    )
    expect(inputValue(wrapper)).toBe('2026/12/10')

    await wrapper.setProps({ modelValue: D(2026, 12, 20) })
    expect(inputValue(wrapper)).toBe('2026/12/20')
  })
})

describe('VtDateInput locale、SSR 与无障碍', () => {
  it('locale 覆盖占位文本、操作按钮与多选文案', async () => {
    const wrapper = track(
      mount(
        defineComponent({
          render: () =>
            h(
              VtConfigProvider,
              {
                locale: {
                  dateInputPlaceholder: 'Pick a date',
                  datePickerOk: 'OK',
                  datePickerCancel: 'Cancel',
                  datePickerItemsSelected: '{0} selected'
                }
              },
              () =>
                h(VtDateInput, {
                  multiple: true,
                  displayValue: D(2026, 12, 1)
                })
            )
        }),
        { attachTo: document.body }
      )
    )
    expect((wrapper.find('input').element as HTMLInputElement).placeholder).toBe('Pick a date')

    await wrapper.find('.vt-text-field__field').trigger('click')
    await flushPromises()
    const content = menuContent()!
    expect(content.querySelector('.vt-date-input__action-ok')?.textContent?.trim()).toBe('OK')
    expect(content.querySelector('.vt-date-input__action-cancel')?.textContent?.trim()).toBe(
      'Cancel'
    )
    clickInside(content, '[data-iso="2026-12-10"]')
    clickInside(content, '[data-iso="2026-12-12"]')
    await flushPromises()
    clickInside(content, '.vt-date-input__action-ok')
    await flushPromises()
    expect(inputValue(wrapper)).toBe('2 selected')
  })

  it('SSR 一次性 renderToString 输出输入框、前置图标与格式化文本', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(VtDateInput, { modelValue: D(2026, 12, 25), color: 'success' })
      })
    )
    expect(html).toContain('data-vt-part="date-input"')
    expect(html).toContain('data-vt-part="text-field"')
    expect(html).toContain('2026/12/25')
    expect(html).toContain('vt-text-field__prepend')
    expect(html).toContain('请选择日期')
  })

  it('axe 无障碍检查无违规（关闭态与打开态）', async () => {
    const wrapper = mountInput({ modelValue: D(2026, 12, 25) })
    const axeRules = { rules: { region: { enabled: false } } }
    expect(await axe(wrapper.find('.vt-date-input').element, axeRules)).toHaveNoViolations()

    const content = await openMenu(wrapper)
    expect(await axe(content, axeRules)).toHaveNoViolations()
  })
})
