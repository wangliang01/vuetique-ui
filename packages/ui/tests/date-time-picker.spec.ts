import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { VtDateTimePicker } from '../src'

interface FlatpickrLike {
  input: HTMLInputElement
  calendarContainer: HTMLElement
  formatDate: (date: Date, format: string) => string
  setDate: (date: string | Date, triggerChange?: boolean) => void
}

const wrappers: VueWrapper[] = []

function mountPicker(options: Parameters<typeof mount>[1] = {}) {
  const wrapper = mount(VtDateTimePicker, options) as VueWrapper
  wrappers.push(wrapper)
  return wrapper
}

/** flatpickr 把实例挂在宿主元素的 _flatpickr 上 */
function fpOf(el: Element): FlatpickrLike {
  return (el as unknown as { _flatpickr: FlatpickrLike })._flatpickr
}

function openCalendar(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.flatpickr-calendar.open')
}

/** 当前月份面板里的日期格（排除上 / 下月补位） */
function monthDays(): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(
      '.flatpickr-calendar.open .flatpickr-day:not(.prevMonthDay):not(.nextMonthDay)'
    )
  )
}

function isoDate(day: HTMLElement): string {
  const d = (day as unknown as { dateObj: Date }).dateObj
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

afterEach(() => {
  while (wrappers.length) wrappers.pop()!.unmount()
  document.querySelectorAll('.flatpickr-calendar').forEach((el) => el.remove())
  document.documentElement.classList.remove('vt-theme-dark', 'vt-theme-light')
})

describe('VtDateTimePicker 根结构与默认属性', () => {
  it('渲染 label / 输入外壳 / 只读输入框，label for 指向输入框 id', () => {
    const wrapper = mountPicker({ props: { label: 'Default', placeholder: 'Select date' } })

    expect(wrapper.find('.vt-date-time-picker').exists()).toBe(true)
    const label = wrapper.find('label.vt-date-time-picker__label')
    expect(label.text()).toBe('Default')

    const input = wrapper.find('input.vt-date-time-picker__input')
    expect(input.exists()).toBe(true)
    expect(input.attributes('id')).toBeTruthy()
    expect(label.attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('placeholder')).toBe('Select date')
    expect(input.attributes('readonly')).toBeDefined()

    const field = wrapper.find('.vt-text-field')
    expect(field.attributes('data-variant')).toBe('outlined')
    expect(field.attributes('data-density')).toBe('comfortable')

    // 弹层模式：日历不渲染在组件内部，而是挂到 body 下
    expect(wrapper.find('.vt-date-time-picker__inline').exists()).toBe(false)
    expect(wrapper.find('.flatpickr-calendar').exists()).toBe(false)
    expect(document.querySelector('body > .flatpickr-calendar')).not.toBeNull()
  })

  it('variant / density / hideDetails / prefix / suffix 透传给 VtTextField', () => {
    const wrapper = mountPicker({
      props: { variant: 'filled', density: 'compact', suffix: '天', hideDetails: true }
    })
    const field = wrapper.find('.vt-text-field')
    expect(field.attributes('data-variant')).toBe('filled')
    expect(field.attributes('data-density')).toBe('compact')
    expect(wrapper.find('.vt-text-field__suffix').text()).toBe('天')
  })

  it('attrs 分流：name / autocomplete 给 input，clearable / id / class / style 给外壳与根元素', () => {
    const wrapper = mountPicker({
      props: { modelValue: '2026-03-08', label: '生日' },
      attrs: {
        id: 'birthday-picker',
        class: 'mt-4',
        style: 'max-width: 320px',
        name: 'birthday',
        autocomplete: 'bday',
        clearable: true
      }
    })
    const root = wrapper.find('.vt-date-time-picker')
    expect(root.classes()).toContain('mt-4')
    expect((root.element as HTMLElement).style.maxWidth).toBe('320px')

    const input = wrapper.find('input.vt-date-time-picker__input')
    expect(input.attributes('id')).toBe('birthday-picker')
    expect(input.attributes('name')).toBe('birthday')
    expect(input.attributes('autocomplete')).toBe('bday')
    expect(wrapper.find('label.vt-date-time-picker__label').attributes('for')).toBe(
      'birthday-picker'
    )
    expect(wrapper.find('.vt-text-field__clearable').exists()).toBe(true)
  })
})

describe('VtDateTimePicker 弹层交互与 v-model', () => {
  it('点击输入框弹出日历，点选日期后按默认格式 Y-m-d 回写并显示在输入框', async () => {
    const wrapper = mountPicker({ props: { label: 'Default', placeholder: 'Select date' } })
    const input = wrapper.find('input.vt-date-time-picker__input')

    await input.trigger('click')
    const calendar = openCalendar()
    expect(calendar).not.toBeNull()
    expect(wrapper.find('.vt-text-field').attributes('data-active')).toBeDefined()

    const day = monthDays()[0]
    const expected = isoDate(day)
    day.click()
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([expected])
    expect((input.element as HTMLInputElement).value).toBe(expected)
    // 单选选完自动收起
    expect(openCalendar()).toBeNull()
  })

  it('初始 modelValue 在挂载后即显示，外部改动 v-model 同步到输入框', async () => {
    const wrapper = mountPicker({ props: { modelValue: '2026-03-08' } })
    const input = wrapper.find('input.vt-date-time-picker__input')
    expect((input.element as HTMLInputElement).value).toBe('2026-03-08')

    await wrapper.setProps({ modelValue: '2026-04-01' })
    expect((input.element as HTMLInputElement).value).toBe('2026-04-01')

    await wrapper.setProps({ modelValue: '' })
    expect((input.element as HTMLInputElement).value).toBe('')
  })

  it('用户 config 的 hook 与内部 hook 合并执行：onChange 两者都会调用', async () => {
    const onChange = vi.fn()
    const wrapper = mountPicker({ props: { config: { onChange } } })
    await wrapper.find('input.vt-date-time-picker__input').trigger('click')
    const day = monthDays()[0]
    day.click()
    await nextTick()

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([isoDate(day)])
  })

  it('自定义 dateFormat（Human Friendly）：回写与输入框显示都按 F j, Y 格式化', async () => {
    const wrapper = mountPicker({ props: { config: { dateFormat: 'F j, Y' } } })
    const input = wrapper.find('input.vt-date-time-picker__input')
    await input.trigger('click')
    const day = monthDays()[0]
    const expected = fpOf(input.element).formatDate(
      (day as unknown as { dateObj: Date }).dateObj,
      'F j, Y'
    )
    day.click()
    await nextTick()

    expect(expected).toMatch(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([expected])
    expect((input.element as HTMLInputElement).value).toBe(expected)
  })

  it('config.mode = range：两次点选后以「起点 to 终点」回写', async () => {
    const wrapper = mountPicker({ props: { config: { mode: 'range' } } })
    const input = wrapper.find('input.vt-date-time-picker__input')
    await input.trigger('click')

    const days = monthDays()
    const startIso = isoDate(days[0])
    const endIso = isoDate(days[4])
    days[0].click()
    await nextTick()

    // 选完起点日历保持打开，重新查询终点格（重绘后旧引用可能失效）
    const end = monthDays().find((day) => isoDate(day) === endIso)!
    expect(openCalendar()).not.toBeNull()
    end.click()
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([`${startIso} to ${endIso}`])
    expect((input.element as HTMLInputElement).value).toBe(`${startIso} to ${endIso}`)
  })

  it('config.mode = multiple：多选以「, 」拼接回写', async () => {
    const wrapper = mountPicker({ props: { config: { mode: 'multiple', dateFormat: 'Y-m-d' } } })
    const input = wrapper.find('input.vt-date-time-picker__input')
    await input.trigger('click')

    const days = monthDays()
    const firstIso = isoDate(days[0])
    const secondIso = isoDate(days[2])
    days[0].click()
    await nextTick()
    monthDays()
      .find((day) => isoDate(day) === secondIso)!
      .click()
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([`${firstIso}, ${secondIso}`])
  })

  it('时间选择（enableTime + noCalendar + dateFormat: H:i）：面板只有时间，回写 HH:mm', async () => {
    const wrapper = mountPicker({
      props: { config: { enableTime: true, noCalendar: true, dateFormat: 'H:i' } }
    })
    const input = wrapper.find('input.vt-date-time-picker__input')
    await input.trigger('click')

    const calendar = openCalendar()!
    expect(calendar.classList.contains('noCalendar')).toBe(true)
    expect(calendar.querySelector('.flatpickr-time')).not.toBeNull()
    expect(calendar.querySelector('.flatpickr-day')).toBeNull()

    fpOf(input.element).setDate('14:30', true)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['14:30'])
    expect((input.element as HTMLInputElement).value).toBe('14:30')
  })

  it('清空按钮：先发 update:modelValue ""，再发 click:clear；外部把 v-model 置空后输入框清空', async () => {
    const wrapper = mountPicker({
      props: { modelValue: '2026-03-08', clearable: true }
    })
    const input = wrapper.find('input.vt-date-time-picker__input')
    await wrapper.find('.vt-text-field__clearable .vt-icon').trigger('click')
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('click:clear')).toHaveLength(1)

    await wrapper.setProps({ modelValue: '' })
    expect((input.element as HTMLInputElement).value).toBe('')
  })

  it('config 响应式：动态改 disable 后对应日期变灰不可选，改 dateFormat 后输入框按新格式显示', async () => {
    const wrapper = mountPicker({
      props: { modelValue: '2026-12-10', config: { dateFormat: 'Y-m-d' } }
    })
    const input = wrapper.find('input.vt-date-time-picker__input')
    await wrapper.setProps({
      config: { dateFormat: 'Y/m/d', disable: [{ from: '2026-12-20', to: '2026-12-25' }] }
    })
    await nextTick()

    expect((input.element as HTMLInputElement).value).toBe('2026/12/10')

    await input.trigger('click')
    const disabled = monthDays().filter((day) => day.classList.contains('flatpickr-disabled'))
    expect(disabled.map(isoDate)).toEqual([
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25'
    ])
  })

  it('disabled：输入框禁用，点击不会打开日历', async () => {
    const wrapper = mountPicker({ attrs: { disabled: true } })
    const input = wrapper.find('input.vt-date-time-picker__input')
    expect(input.attributes('disabled')).toBeDefined()
    expect(wrapper.find('.vt-text-field').attributes('data-disabled')).toBeDefined()

    await input.trigger('click')
    expect(openCalendar()).toBeNull()
  })

  it('focus / blur 接入 VtTextField：update:focused 依次发 true / false，失焦后不再保持聚焦态', async () => {
    const wrapper = mountPicker({ attachTo: document.body })
    const input = wrapper.find('input.vt-date-time-picker__input')
    const field = () => wrapper.find('.vt-text-field')

    await input.trigger('focus')
    expect(wrapper.emitted('update:focused')?.at(-1)).toEqual([true])
    expect(field().attributes('data-focused')).toBeDefined()

    await input.trigger('blur')
    expect(wrapper.emitted('update:focused')?.at(-1)).toEqual([false])
    expect(field().attributes('data-focused')).toBeUndefined()
  })
})

describe('VtDateTimePicker inline 模式', () => {
  it('日历固定渲染在输入框下方，输入框只展示当前值', async () => {
    const wrapper = mountPicker({
      props: { label: 'Inline', placeholder: 'Select Date', config: { inline: true } }
    })

    const inline = wrapper.find('.vt-date-time-picker__inline')
    expect(inline.exists()).toBe(true)
    // flatpickr 把内联日历插在挂载 div 的紧邻后面（仍在组件根元素内）
    const calendar = wrapper.find('.flatpickr-calendar')
    expect(calendar.exists()).toBe(true)
    expect(calendar.classes()).toContain('inline')
    expect(inline.element.nextElementSibling).toBe(calendar.element)
    // 不会在 body 下再挂一份浮动日历
    expect(document.body.querySelectorAll('.flatpickr-calendar')).toHaveLength(0)

    const input = wrapper.find('input.vt-date-time-picker__input')
    expect((input.element as HTMLInputElement).value).toBe('')
    expect(input.attributes('readonly')).toBeDefined()

    const day = wrapper.find(
      '.flatpickr-calendar .flatpickr-day:not(.prevMonthDay):not(.nextMonthDay)'
    )
    const expected = isoDate(day.element as HTMLElement)
    ;(day.element as HTMLElement).click()
    await nextTick()

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([expected])

    await wrapper.setProps({ modelValue: expected })
    expect((input.element as HTMLInputElement).value).toBe(expected)
  })
})

describe('VtDateTimePicker 主题同步与清理', () => {
  it('日历容器跟随最近的 vt-theme-dark 祖先获取主题类', () => {
    const Host = {
      components: { VtDateTimePicker },
      template: '<div class="vt-theme-dark"><VtDateTimePicker label="Dark" /></div>'
    }
    const wrapper = mount(Host) as VueWrapper
    wrappers.push(wrapper)

    const calendar = document.querySelector<HTMLElement>(
      'body > .flatpickr-calendar'
    ) as HTMLElement
    expect(calendar).not.toBeNull()
    expect(calendar.classList.contains('vt-theme-dark')).toBe(true)
    expect(calendar.classList.contains('vt-theme-light')).toBe(false)
  })

  it('页面级切主题（html 上切 vt-theme-light / vt-theme-dark）时日历容器跟着更新', async () => {
    const wrapper = mountPicker({ attachTo: document.body })
    const calendar = document.querySelector<HTMLElement>('body > .flatpickr-calendar')!
    expect(calendar.classList.contains('vt-theme-dark')).toBe(false)

    document.documentElement.classList.add('vt-theme-dark')
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(calendar.classList.contains('vt-theme-dark')).toBe(true)

    document.documentElement.classList.remove('vt-theme-dark')
    document.documentElement.classList.add('vt-theme-light')
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(calendar.classList.contains('vt-theme-dark')).toBe(false)
    expect(calendar.classList.contains('vt-theme-light')).toBe(true)
  })

  it('卸载时销毁 flatpickr，body 下不残留日历', () => {
    const wrapper = mountPicker()
    expect(document.querySelectorAll('.flatpickr-calendar')).toHaveLength(1)
    wrapper.unmount()
    wrappers.pop()
    expect(document.querySelectorAll('.flatpickr-calendar')).toHaveLength(0)
  })
})

describe('VtDateTimePicker SSR', () => {
  it('服务端渲染不访问 window，输出 label 与只读输入框', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(VtDateTimePicker, { label: 'Date', placeholder: 'Pick a date' })
      })
    )
    expect(html).toContain('vt-date-time-picker')
    expect(html).toContain('Pick a date')
    expect(html).toContain('Date')
    expect(html).toContain('readonly')
    expect(html).not.toContain('flatpickr-calendar')
  })
})
