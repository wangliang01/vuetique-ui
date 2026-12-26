import { afterEach, describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtConfigProvider } from '@vuetique/core'
import { VtTimePicker } from '../src'

const mounted: VueWrapper[] = []
function track<T extends VueWrapper>(wrapper: T): T {
  mounted.push(wrapper)
  return wrapper
}
afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

function mountPicker(props: Record<string, unknown> = {}) {
  return track(mount(VtTimePicker, { props, attachTo: document.body }))
}

const clock = (wrapper: VueWrapper) => wrapper.find('[data-vt-part="time-picker-clock"]')
const tick = (wrapper: VueWrapper, value: number) =>
  wrapper.find(`[data-vt-part="time-picker-clock-item"][data-value="${value}"]`)
const ticks = (wrapper: VueWrapper) => wrapper.findAll('[data-vt-part="time-picker-clock-item"]')
const hourBtn = (wrapper: VueWrapper) => wrapper.find('[data-vt-part="time-picker-hour"]')
const minuteBtn = (wrapper: VueWrapper) => wrapper.find('[data-vt-part="time-picker-minute"]')
const hand = (wrapper: VueWrapper) =>
  wrapper.find('[data-vt-part="time-picker-hand"]').element as HTMLElement
const selecting = (wrapper: VueWrapper) =>
  wrapper.find('.vt-time-picker').attributes('data-selecting')

const AMPM_HOUR_TEXTS = ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11']

describe('VtTimePicker 根元素与默认结构', () => {
  it('默认 ampm 小时表盘 0–11、空值显示 --、时段按钮在时间按钮旁', () => {
    const wrapper = mountPicker()
    const root = wrapper.find('.vt-time-picker')
    expect(root.attributes('data-vt-part')).toBe('time-picker')
    expect(root.attributes('data-format')).toBe('ampm')
    expect(root.attributes('data-selecting')).toBe('hour')
    expect(root.attributes('data-elevation')).toBe('2')
    expect(root.attributes('data-disabled')).toBeUndefined()
    expect(root.attributes('data-readonly')).toBeUndefined()
    expect((root.element as HTMLElement).style.getPropertyValue('--vt-time-picker-elevation')).toBe(
      'var(--vt-elevation-2)'
    )
    // 默认 primary：不写 accent 覆盖变量，交给样式表
    expect((root.element as HTMLElement).style.getPropertyValue('--vt-time-picker-accent')).toBe('')

    expect(wrapper.find('[data-vt-part="time-picker-title"]').text().trim()).toBe('选择时间')
    expect(hourBtn(wrapper).text().trim()).toBe('--')
    expect(minuteBtn(wrapper).text().trim()).toBe('--')
    expect(wrapper.find('[data-vt-part="time-picker-second"]').exists()).toBe(false)
    expect(hourBtn(wrapper).attributes('data-selected')).toBe('')
    expect(hourBtn(wrapper).attributes('aria-pressed')).toBe('true')
    expect(hourBtn(wrapper).attributes('aria-label')).toBe('小时 --')
    expect(minuteBtn(wrapper).attributes('aria-pressed')).toBe('false')

    // 默认 ampm 且 ampmInTitle=false：时段按钮在 controls 里，不在标题行
    expect(
      wrapper.find('[data-vt-part="time-picker-header"] [data-vt-part="time-picker-ampm"]').exists()
    ).toBe(false)
    const ampm = wrapper.find(
      '[data-vt-part="time-picker-controls"] [data-vt-part="time-picker-ampm"]'
    )
    expect(ampm.exists()).toBe(true)
    expect(ampm.attributes('role')).toBe('group')
    expect(ampm.attributes('aria-label')).toBe('上午或下午')
    expect(wrapper.find('[data-vt-part="time-picker-am"]').text().trim()).toBe('上午')
    expect(wrapper.find('[data-vt-part="time-picker-pm"]').text().trim()).toBe('下午')
    expect(wrapper.find('[data-vt-part="time-picker-am"]').attributes('data-selected')).toBe('')

    // 小时表盘：0–11 共 12 格，文字 12,1,…11
    const clockEl = clock(wrapper)
    expect(clockEl.attributes('role')).toBe('slider')
    expect(clockEl.attributes('tabindex')).toBe('0')
    expect(clockEl.attributes('aria-label')).toBe('小时')
    expect(clockEl.attributes('aria-valuemin')).toBe('0')
    expect(clockEl.attributes('aria-valuemax')).toBe('11')
    expect(clockEl.attributes('aria-valuenow')).toBe('0')
    expect(clockEl.attributes('aria-valuetext')).toBe('小时 12')
    expect(clockEl.attributes('aria-disabled')).toBeUndefined()

    expect(ticks(wrapper)).toHaveLength(12)
    expect(ticks(wrapper).map((t) => t.attributes('data-value'))).toEqual(
      AMPM_HOUR_TEXTS.map((_, index) => String(index))
    )
    expect(ticks(wrapper).map((t) => t.text().trim())).toEqual(AMPM_HOUR_TEXTS)
    expect(tick(wrapper, 0).attributes('data-active')).toBe('')
    expect(tick(wrapper, 1).attributes('data-active')).toBeUndefined()
    expect(hand(wrapper).style.transform).toContain('rotate(0deg)')
  })

  it('初始值 14:30：显示 02:30、pm 选中、pm 小时表盘 12–23 且指针 60°', () => {
    const wrapper = mountPicker({ modelValue: '14:30' })
    expect(hourBtn(wrapper).text().trim()).toBe('02')
    expect(minuteBtn(wrapper).text().trim()).toBe('30')
    expect(wrapper.find('[data-vt-part="time-picker-pm"]').attributes('data-selected')).toBe('')
    expect(
      wrapper.find('[data-vt-part="time-picker-am"]').attributes('data-selected')
    ).toBeUndefined()

    const clockEl = clock(wrapper)
    expect(clockEl.attributes('aria-valuemin')).toBe('12')
    expect(clockEl.attributes('aria-valuemax')).toBe('23')
    expect(clockEl.attributes('aria-valuenow')).toBe('14')
    expect(clockEl.attributes('aria-valuetext')).toBe('小时 2')
    expect(ticks(wrapper)).toHaveLength(12)
    expect(ticks(wrapper).map((t) => t.text().trim())).toEqual(AMPM_HOUR_TEXTS)
    expect(tick(wrapper, 14).attributes('data-active')).toBe('')
    expect(hand(wrapper).style.transform).toContain('rotate(60deg)')
  })

  it('外部更新 modelValue 时同步显示与时段', async () => {
    const wrapper = mountPicker({ modelValue: '14:30' })
    await wrapper.setProps({ modelValue: '23:59' })
    expect(hourBtn(wrapper).text().trim()).toBe('11')
    expect(minuteBtn(wrapper).text().trim()).toBe('59')
    expect(clock(wrapper).attributes('aria-valuenow')).toBe('23')
    expect(tick(wrapper, 23).attributes('data-active')).toBe('')

    await wrapper.setProps({ modelValue: '09:05' })
    expect(hourBtn(wrapper).text().trim()).toBe('09')
    expect(wrapper.find('[data-vt-part="time-picker-am"]').attributes('data-selected')).toBe('')
  })

  it('自定义 title / hideHeader', () => {
    const wrapper = mountPicker({ title: '预约时间' })
    expect(wrapper.find('[data-vt-part="time-picker-title"]').text().trim()).toBe('预约时间')

    const hidden = mountPicker({ hideHeader: true })
    expect(hidden.find('[data-vt-part="time-picker-header"]').exists()).toBe(false)
    expect(hidden.find('[data-vt-part="time-picker-title"]').exists()).toBe(false)
  })
})

describe('VtTimePicker 表盘选择与事件', () => {
  it('点刻度选小时自动进入分钟段；分钟选完 emit update:modelValue', async () => {
    const wrapper = mountPicker()
    await tick(wrapper, 3).trigger('click')
    expect(wrapper.emitted('update:hour')).toEqual([[3]])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(selecting(wrapper)).toBe('minute')
    expect(hourBtn(wrapper).text().trim()).toBe('03')
    expect(hourBtn(wrapper).attributes('data-selected')).toBeUndefined()
    expect(minuteBtn(wrapper).attributes('data-selected')).toBe('')

    expect(ticks(wrapper)).toHaveLength(12)
    expect(ticks(wrapper).map((t) => t.text().trim())).toEqual([
      '00',
      '05',
      '10',
      '15',
      '20',
      '25',
      '30',
      '35',
      '40',
      '45',
      '50',
      '55'
    ])

    await tick(wrapper, 30).trigger('click')
    expect(wrapper.emitted('update:minute')).toEqual([[30]])
    expect(wrapper.emitted('update:modelValue')).toEqual([['03:30']])
    expect(minuteBtn(wrapper).text().trim()).toBe('30')
    expect(selecting(wrapper)).toBe('minute')
  })

  it('点击小时 / 分钟按钮切回对应段', async () => {
    const wrapper = mountPicker({ modelValue: '14:30' })
    await minuteBtn(wrapper).trigger('click')
    expect(selecting(wrapper)).toBe('minute')
    await hourBtn(wrapper).trigger('click')
    expect(selecting(wrapper)).toBe('hour')
    expect(hand(wrapper).style.transform).toContain('rotate(60deg)')
  })

  it('useSeconds：三段显示、秒选择与分段推进都带秒输出', async () => {
    const wrapper = mountPicker({ useSeconds: true, modelValue: '08:15:30' })
    const second = wrapper.find('[data-vt-part="time-picker-second"]')
    expect(second.exists()).toBe(true)
    expect(second.text().trim()).toBe('30')
    await second.trigger('click')
    expect(selecting(wrapper)).toBe('second')
    await tick(wrapper, 45).trigger('click')
    expect(wrapper.emitted('update:second')).toEqual([[45]])
    expect(wrapper.emitted('update:modelValue')).toEqual([['08:15:45']])

    // 分段推进：小时 → 分钟 → 秒
    const advance = mountPicker({ useSeconds: true })
    await tick(advance, 9).trigger('click')
    expect(selecting(advance)).toBe('minute')
    expect(advance.emitted('update:modelValue')).toBeUndefined()
    await tick(advance, 20).trigger('click')
    expect(selecting(advance)).toBe('second')
    expect(advance.emitted('update:modelValue')).toBeUndefined()
    // 秒盘刻度步进为 5：只有 0 / 5 / … / 55
    expect(tick(advance, 7).exists()).toBe(false)
    await tick(advance, 10).trigger('click')
    expect(advance.emitted('update:modelValue')).toEqual([['09:20:10']])
  })

  it('24hr：双层表盘 0–23，内圈 12–23，点内圈小时直接输出 24 小时制', async () => {
    const wrapper = mountPicker({ format: '24hr', modelValue: '14:30' })
    expect(wrapper.find('.vt-time-picker').attributes('data-format')).toBe('24hr')
    expect(hourBtn(wrapper).text().trim()).toBe('14')
    expect(wrapper.find('[data-vt-part="time-picker-ampm"]').exists()).toBe(false)

    const clockEl = clock(wrapper)
    expect(clockEl.attributes('aria-valuemin')).toBe('0')
    expect(clockEl.attributes('aria-valuemax')).toBe('23')
    expect(clockEl.attributes('aria-valuetext')).toBe('小时 14')
    expect(ticks(wrapper)).toHaveLength(24)
    expect(ticks(wrapper).map((t) => t.text().trim())).toEqual(
      Array.from({ length: 24 }, (_, index) => String(index))
    )
    expect(tick(wrapper, 14).attributes('data-inner')).toBe('')
    expect(tick(wrapper, 3).attributes('data-inner')).toBeUndefined()
    expect(wrapper.find('[data-vt-part="time-picker-hand"]').attributes('data-inner')).toBe('')
    expect(hand(wrapper).style.transform).toContain('rotate(420deg)')
    expect(hand(wrapper).style.transform).toContain('scaleY(0.62)')

    await tick(wrapper, 20).trigger('click')
    expect(wrapper.emitted('update:hour')).toEqual([[20]])
    expect(wrapper.emitted('update:modelValue')).toEqual([['20:30']])
    expect(selecting(wrapper)).toBe('minute')
  })

  it('时段切换：pm → am 换算小时并 emit update:period / modelValue', async () => {
    const wrapper = mountPicker({ modelValue: '14:30' })
    await wrapper.find('[data-vt-part="time-picker-am"]').trigger('click')
    expect(wrapper.emitted('update:period')).toEqual([['am']])
    expect(hourBtn(wrapper).text().trim()).toBe('02')
    expect(wrapper.find('[data-vt-part="time-picker-am"]').attributes('data-selected')).toBe('')
    expect(wrapper.emitted('update:modelValue')).toEqual([['02:30']])

    // 空值切换只改时段，不出 modelValue
    const empty = mountPicker()
    await empty.find('[data-vt-part="time-picker-pm"]').trigger('click')
    expect(empty.emitted('update:period')).toEqual([['pm']])
    expect(empty.emitted('update:modelValue')).toBeUndefined()
  })

  it('ampmInTitle：时段按钮放进标题行；hideHeader 时回到时间按钮旁', () => {
    const wrapper = mountPicker({ ampmInTitle: true })
    expect(
      wrapper.find('[data-vt-part="time-picker-header"] [data-vt-part="time-picker-ampm"]').exists()
    ).toBe(true)
    expect(
      wrapper
        .find('[data-vt-part="time-picker-controls"] [data-vt-part="time-picker-ampm"]')
        .exists()
    ).toBe(false)

    const hidden = mountPicker({ ampmInTitle: true, hideHeader: true })
    expect(hidden.find('[data-vt-part="time-picker-header"]').exists()).toBe(false)
    expect(
      hidden
        .find('[data-vt-part="time-picker-controls"] [data-vt-part="time-picker-ampm"]')
        .exists()
    ).toBe(true)
  })
})

describe('VtTimePicker allowed / min / max / 滚轮 / 键盘', () => {
  it('allowedHours 数组：非允许小时禁用且点击无效', async () => {
    const wrapper = mountPicker({ allowedHours: [9, 10, 11] })
    expect(tick(wrapper, 8).attributes('data-disabled')).toBe('')
    expect(tick(wrapper, 9).attributes('data-disabled')).toBeUndefined()
    await tick(wrapper, 8).trigger('click')
    expect(wrapper.emitted('update:hour')).toBeUndefined()
    await tick(wrapper, 10).trigger('click')
    expect(wrapper.emitted('update:hour')).toEqual([[10]])
  })

  it('min / max 限制可选小时与分钟', async () => {
    const wrapper = mountPicker({ min: '08:30', max: '18:00' })
    expect(tick(wrapper, 7).attributes('data-disabled')).toBe('')
    expect(tick(wrapper, 8).attributes('data-disabled')).toBeUndefined()
    expect(tick(wrapper, 11).attributes('data-disabled')).toBeUndefined()
    await wrapper.find('[data-vt-part="time-picker-pm"]').trigger('click')
    expect(tick(wrapper, 18).attributes('data-disabled')).toBeUndefined()
    expect(tick(wrapper, 19).attributes('data-disabled')).toBe('')

    // 小时 8 + min 08:30：早于 30 的分钟禁用
    const minutes = mountPicker({ modelValue: '08:20', min: '08:30', max: '18:00' })
    await minuteBtn(minutes).trigger('click')
    expect(tick(minutes, 25).attributes('data-disabled')).toBe('')
    expect(tick(minutes, 30).attributes('data-disabled')).toBeUndefined()
    await tick(minutes, 25).trigger('click')
    expect(minutes.emitted('update:minute')).toBeUndefined()
    await tick(minutes, 30).trigger('click')
    expect(minutes.emitted('update:minute')).toEqual([[30]])
    expect(minutes.emitted('update:modelValue')).toEqual([['08:30']])
  })

  it('scrollable：滚轮前后各步进一个刻度；未开启时不响应', async () => {
    const wrapper = mountPicker({ scrollable: true })
    await clock(wrapper).trigger('wheel', { deltaY: -100 })
    expect(wrapper.emitted('update:hour')).toEqual([[1]])
    await clock(wrapper).trigger('wheel', { deltaY: 100 })
    expect(wrapper.emitted('update:hour')).toEqual([[1], [0]])

    const locked = mountPicker({})
    await clock(locked).trigger('wheel', { deltaY: -100 })
    expect(locked.emitted('update:hour')).toBeUndefined()
  })

  it('键盘：方向键逐刻度、Home / End 首尾，改值后 emit', async () => {
    const wrapper = mountPicker({ modelValue: '10:30' })
    const hours = () => wrapper.emitted('update:hour') as unknown[][]

    await clock(wrapper).trigger('keydown', { key: 'ArrowUp' })
    expect(hours().at(-1)).toEqual([11])
    expect(wrapper.emitted('update:modelValue')).toEqual([['11:30']])

    await clock(wrapper).trigger('keydown', { key: 'ArrowDown' })
    expect(hours().at(-1)).toEqual([10])

    await clock(wrapper).trigger('keydown', { key: 'Home' })
    expect(hours().at(-1)).toEqual([0])

    await clock(wrapper).trigger('keydown', { key: 'End' })
    expect(hours().at(-1)).toEqual([11])
    expect((wrapper.emitted('update:modelValue') as unknown[][]).at(-1)).toEqual(['11:30'])
  })

  it('disabled / readonly：不响应点击、键盘与时段切换', async () => {
    const disabled = mountPicker({ disabled: true, modelValue: '10:30' })
    expect(disabled.find('.vt-time-picker').attributes('data-disabled')).toBe('')
    expect(clock(disabled).attributes('tabindex')).toBe('-1')
    expect(clock(disabled).attributes('aria-disabled')).toBe('true')
    expect(hourBtn(disabled).attributes('disabled')).toBeDefined()
    expect(disabled.find('[data-vt-part="time-picker-am"]').attributes('disabled')).toBeDefined()
    await tick(disabled, 9).trigger('click')
    await clock(disabled).trigger('keydown', { key: 'ArrowUp' })
    await disabled.find('[data-vt-part="time-picker-pm"]').trigger('click')
    expect(disabled.emitted('update:hour')).toBeUndefined()
    expect(disabled.emitted('update:period')).toBeUndefined()
    expect(disabled.emitted('update:modelValue')).toBeUndefined()

    const readonly = mountPicker({ readonly: true, modelValue: '10:30' })
    expect(readonly.find('.vt-time-picker').attributes('data-readonly')).toBe('')
    expect(clock(readonly).attributes('tabindex')).toBe('0')
    expect(clock(readonly).attributes('aria-readonly')).toBe('true')
    await tick(readonly, 9).trigger('click')
    await clock(readonly).trigger('keydown', { key: 'ArrowUp' })
    await readonly.find('[data-vt-part="time-picker-pm"]').trigger('click')
    expect(readonly.emitted('update:hour')).toBeUndefined()
    expect(readonly.emitted('update:period')).toBeUndefined()
  })
})

describe('VtTimePicker 插槽、locale、SSR 与无障碍', () => {
  it('title / actions 插槽与 locale 覆盖', () => {
    const wrapper = track(
      mount(VtTimePicker, {
        slots: {
          title: () => h('strong', { 'data-custom': 'title' }, '自定义标题'),
          actions: () => h('button', { 'data-custom': 'action' }, '确定')
        },
        attachTo: document.body
      })
    )
    expect(wrapper.find('[data-custom="title"]').text()).toBe('自定义标题')
    expect(wrapper.find('[data-vt-part="time-picker-actions"]').exists()).toBe(true)
    expect(wrapper.find('[data-custom="action"]').text()).toBe('确定')

    const localized = track(
      mount(
        defineComponent({
          render: () =>
            h(
              VtConfigProvider,
              { locale: { timePickerTitle: 'Pick a time', timePickerAm: 'AM' } },
              () => h(VtTimePicker)
            )
        }),
        { attachTo: document.body }
      )
    )
    expect(localized.find('[data-vt-part="time-picker-title"]').text().trim()).toBe('Pick a time')
    expect(localized.find('[data-vt-part="time-picker-am"]').text().trim()).toBe('AM')
    // 未覆盖的字段仍取默认值
    expect(localized.find('[data-vt-part="time-picker-pm"]').text().trim()).toBe('下午')
  })

  it('SSR 一次性 renderToString 输出表盘结构与样式变量', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(VtTimePicker, {
            modelValue: '14:30:45',
            useSeconds: true,
            format: '24hr',
            color: 'success',
            elevation: 3
          })
      })
    )
    expect(html).toContain('data-vt-part="time-picker"')
    expect(html).toContain('data-format="24hr"')
    expect(html).toContain('data-vt-part="time-picker-clock"')
    expect(html).toContain('role="slider"')
    expect(html).toContain('data-vt-part="time-picker-second"')
    expect(html).toContain('data-value="23"')
    expect(html).toContain('--vt-time-picker-elevation:var(--vt-elevation-3)')
    expect(html).toContain('--vt-time-picker-accent:var(--vt-color-success)')
  })

  it('axe 无障碍检查无违规（含秒模式）', async () => {
    const wrapper = mountPicker({ modelValue: '14:30' })
    const axeRules = { rules: { region: { enabled: false } } }
    expect(await axe(wrapper.find('.vt-time-picker').element, axeRules)).toHaveNoViolations()

    await wrapper.setProps({ useSeconds: true })
    expect(await axe(wrapper.find('.vt-time-picker').element, axeRules)).toHaveNoViolations()
  })
})
