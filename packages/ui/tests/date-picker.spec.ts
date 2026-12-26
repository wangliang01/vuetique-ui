import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtDatePicker } from '../src'

/** 1-based 月份构造本地日期，测试里更直观 */
const D = (year: number, month: number, day: number, hour = 0, minute = 0) =>
  new Date(year, month - 1, day, hour, minute)

const mounted: VueWrapper[] = []
function track<T extends VueWrapper>(wrapper: T): T {
  mounted.push(wrapper)
  return wrapper
}
afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
  vi.useRealTimers()
})

/** 默认挂在 2026 年 12 月（非受控，month/year 不传时由 displayValue 决定初始视图） */
function mountDec(props: Record<string, unknown> = {}, slots?: Record<string, unknown>) {
  return track(
    mount(VtDatePicker, {
      props: { displayValue: D(2026, 12, 1), ...props },
      slots,
      attachTo: document.body
    })
  )
}

const day = (wrapper: VueWrapper, iso: string) => wrapper.find(`[data-iso="${iso}"]`)
const gridcells = (wrapper: VueWrapper) => wrapper.findAll('[role="gridcell"]')
const dayButtons = (wrapper: VueWrapper) => wrapper.findAll('[data-vt-part="date-picker-day"]')
const headerText = (wrapper: VueWrapper) =>
  wrapper.find('[data-vt-part="date-picker-header"]').text().trim()
const monthLabel = (wrapper: VueWrapper) =>
  wrapper.find('[data-vt-part="date-picker-month-btn"]').text().trim()

describe('VtDatePicker 根元素与默认结构', () => {
  it('默认渲染根钩子、标题、头部、控件按钮与周一起始 6 行月历', () => {
    const wrapper = mountDec()
    const root = wrapper.find('.vt-date-picker')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('date-picker')
    expect(root.attributes('data-view-mode')).toBe('month')
    expect(root.attributes('data-elevation')).toBe('2')
    expect(root.attributes('data-disabled')).toBeUndefined()
    expect(root.attributes('data-readonly')).toBeUndefined()
    expect(root.attributes('data-show-week')).toBeUndefined()
    expect((root.element as HTMLElement).style.getPropertyValue('--vt-date-picker-elevation')).toBe(
      'var(--vt-elevation-2)'
    )
    // 默认 primary：不写 accent 覆盖变量，交给样式表
    expect((root.element as HTMLElement).style.getPropertyValue('--vt-date-picker-accent')).toBe('')

    expect(wrapper.find('[data-vt-part="date-picker-title"]').text().trim()).toBe('选择日期')
    expect(headerText(wrapper)).toBe('请选择日期')
    expect(wrapper.find('[data-vt-part="date-picker-controls"]').exists()).toBe(true)
    expect(monthLabel(wrapper)).toBe('2026年12月')

    const modeBtn = wrapper.find('[data-vt-part="date-picker-mode-btn"]')
    expect(modeBtn.attributes('aria-label')).toBe('切换年份视图')
    expect(modeBtn.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('[data-vt-part="date-picker-prev"]').attributes('aria-label')).toBe(
      '上个月'
    )
    expect(wrapper.find('[data-vt-part="date-picker-next"]').attributes('aria-label')).toBe(
      '下个月'
    )

    const grid = wrapper.find('[data-vt-part="date-picker-grid"]')
    expect(grid.attributes('role')).toBe('grid')
    expect(grid.attributes('aria-label')).toBe('2026年12月')
    expect(grid.attributes('aria-readonly')).toBeUndefined()
    expect(grid.attributes('aria-disabled')).toBeUndefined()

    // 表头：周一 … 周日，列头带长星期名 aria-label
    const headers = wrapper.findAll('[role="columnheader"]')
    expect(headers.map((h) => h.text())).toEqual(['一', '二', '三', '四', '五', '六', '日'])
    expect(headers.map((h) => h.attributes('aria-label'))).toEqual([
      '星期一',
      '星期二',
      '星期三',
      '星期四',
      '星期五',
      '星期六',
      '星期日'
    ])

    // static 默认补齐 6 周：1 行表头 + 6 行日期，每行 7 个 gridcell
    const rows = wrapper.findAll('[role="row"]')
    expect(rows).toHaveLength(7)
    expect(gridcells(wrapper)).toHaveLength(42)
    expect(wrapper.findAll('.vt-date-picker__actions').length).toBe(0)
  })

  it('2026-12：可见 31 天（相邻月默认隐藏且不渲染按钮），首尾日期正确', () => {
    const wrapper = mountDec()
    const buttons = dayButtons(wrapper)
    expect(buttons).toHaveLength(31)
    expect(buttons[0]!.attributes('data-iso')).toBe('2026-12-01')
    expect(buttons[30]!.attributes('data-iso')).toBe('2026-12-31')
    // 11/30 与 1/1–1/10 的 gridcell 仍在网格里但标记 data-hidden，且不含按钮
    const hidden = wrapper.findAll('[role="gridcell"][data-hidden]')
    expect(hidden).toHaveLength(11)
    expect(hidden.every((cell) => cell.find('button').exists() === false)).toBe(true)
    // 日期按钮带完整日期 aria-label
    expect(day(wrapper, '2026-12-25').attributes('aria-label')).toBe('2026年12月25日星期五')
    expect(day(wrapper, '2026-12-01').attributes('data-selected')).toBeUndefined()
    expect(day(wrapper, '2026-12-01').attributes('aria-selected')).toBeUndefined()
    expect(wrapper.find('[role="gridcell"][aria-selected="true"]').exists()).toBe(false)
    expect(monthLabel(wrapper)).toBe('2026年12月')
  })

  it('今天高亮：data-today 与 aria-current="date"', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 25, 10, 0))
    const wrapper = mountDec()
    const today = day(wrapper, '2026-12-25')
    expect(today.attributes('data-today')).toBe('')
    expect(today.attributes('aria-current')).toBe('date')
    expect(wrapper.findAll('[aria-current="date"]')).toHaveLength(1)
  })

  it('showWeek 显示周序号列（2026-12 第 48–52 周与跨年后的第 1 周）', () => {
    const wrapper = mountDec({ showWeek: true })
    expect(wrapper.find('.vt-date-picker').attributes('data-show-week')).toBe('')
    const cells = wrapper.find('[data-vt-part="date-picker-weeks"]')
    expect(cells.exists()).toBe(true)
    expect(
      wrapper.findAll('[data-vt-part="date-picker-week-number"]').map((c) => c.text().trim())
    ).toEqual(['48', '49', '50', '51', '52', '1'])
  })

  it('dynamic 周数按需（2026-12 为 5 行 = 35 个 gridcell）', () => {
    const wrapper = mountDec({ weeksInMonth: 'dynamic' })
    expect(gridcells(wrapper)).toHaveLength(35)
    expect(wrapper.findAll('[role="row"]')).toHaveLength(6)
  })

  it('强调色、阴影与透传属性', () => {
    const wrapper = track(
      mount(VtDatePicker, {
        props: { displayValue: D(2026, 12, 1), color: 'success', elevation: 0 },
        attrs: { class: 'mt-4', style: 'max-width: 320px', id: 'dp', 'data-testid': 'picker' }
      })
    )
    const root = wrapper.find('.vt-date-picker')
    expect(root.classes()).toContain('mt-4')
    expect(root.attributes('id')).toBe('dp')
    expect(root.attributes('data-testid')).toBe('picker')
    const el = root.element as HTMLElement
    expect(el.style.maxWidth).toBe('320px')
    expect(el.style.getPropertyValue('--vt-date-picker-accent')).toBe('var(--vt-color-success)')
    expect(el.style.getPropertyValue('--vt-date-picker-accent-hover')).toBe(
      'var(--vt-color-success-hover)'
    )
    expect(el.style.getPropertyValue('--vt-date-picker-on-accent')).toBe(
      'var(--vt-color-on-success)'
    )
    expect(el.style.getPropertyValue('--vt-date-picker-elevation')).toBe('none')
    expect(root.attributes('data-elevation')).toBe('0')

    const errorPicker = mountDec({ color: 'error' })
    expect(
      (errorPicker.find('.vt-date-picker').element as HTMLElement).style.getPropertyValue(
        '--vt-date-picker-accent'
      )
    ).toBe('var(--vt-color-danger)')

    const custom = mountDec({ color: 'rgb(10, 20, 30)' })
    const customEl = custom.find('.vt-date-picker').element as HTMLElement
    expect(customEl.style.getPropertyValue('--vt-date-picker-accent')).toBe('rgb(10, 20, 30)')
    expect(customEl.style.getPropertyValue('--vt-date-picker-on-accent')).toBe('#ffffff')

    // 非法 elevation 回退到 2
    const invalid = mountDec({ elevation: 99 })
    expect(invalid.find('.vt-date-picker').attributes('data-elevation')).toBe('2')
  })

  it('自定义 title / header 与 hideHeader', () => {
    const wrapper = mountDec({ title: '预约日期', header: '请选择预约日期' })
    expect(wrapper.find('[data-vt-part="date-picker-title"]').text().trim()).toBe('预约日期')
    expect(headerText(wrapper)).toBe('请选择预约日期')

    const hidden = mountDec({ hideHeader: true })
    expect(hidden.find('[data-vt-part="date-picker-title"]').exists()).toBe(false)
    expect(hidden.find('[data-vt-part="date-picker-header"]').exists()).toBe(false)
    expect(hidden.find('[data-vt-part="date-picker-controls"]').exists()).toBe(true)
  })
})

describe('VtDatePicker 单选', () => {
  it('非受控：点击日期更新内部选中状态、头部文案并 emit Date', async () => {
    const wrapper = mountDec()
    await day(wrapper, '2026-12-10').trigger('click')

    const emitted = wrapper.emitted('update:modelValue') as unknown[][]
    expect(emitted).toHaveLength(1)
    const selected = emitted[0]![0] as Date
    expect(selected instanceof Date).toBe(true)
    expect(selected.getTime()).toBe(D(2026, 12, 10).getTime())

    expect(day(wrapper, '2026-12-10').attributes('data-selected')).toBe('')
    // aria-selected 在 gridcell 上（按钮带 data-selected）
    const cell = day(wrapper, '2026-12-10').element.closest('[role="gridcell"]')
    expect(cell?.getAttribute('aria-selected')).toBe('true')
    expect(wrapper.find('[role="gridcell"][aria-selected="true"]').exists()).toBe(true)
    expect(wrapper.findAll('[role="gridcell"][aria-selected="true"]')).toHaveLength(1)
    expect(headerText(wrapper)).toBe('12月10日周四')

    // 再点另一天：单选不累加，选中态迁移
    await day(wrapper, '2026-12-15').trigger('click')
    expect(day(wrapper, '2026-12-10').attributes('data-selected')).toBeUndefined()
    expect(day(wrapper, '2026-12-15').attributes('data-selected')).toBe('')
    expect(
      dayButtons(wrapper).filter((b) => b.attributes('data-selected') !== undefined)
    ).toHaveLength(1)
    expect(headerText(wrapper)).toBe('12月15日周二')
  })

  it('受控：点击只 emit 不改选中态；外部更新 modelValue 后视图跟随到该月', async () => {
    const wrapper = mountDec({ modelValue: D(2026, 12, 10) })
    await day(wrapper, '2026-12-15').trigger('click')
    const emitted = wrapper.emitted('update:modelValue') as unknown[][]
    expect(emitted).toHaveLength(1)
    expect((emitted[0]![0] as Date).getTime()).toBe(D(2026, 12, 15).getTime())
    expect(day(wrapper, '2026-12-10').attributes('data-selected')).toBe('')
    expect(day(wrapper, '2026-12-15').attributes('data-selected')).toBeUndefined()

    await wrapper.setProps({ modelValue: D(2026, 8, 3) })
    expect(monthLabel(wrapper)).toBe('2026年8月')
    expect(day(wrapper, '2026-08-03').attributes('data-selected')).toBe('')
    expect(headerText(wrapper)).toBe('8月3日周一')
    // 初始选中日期决定首屏月份（不传 displayValue）
    const direct = track(
      mount(VtDatePicker, { props: { modelValue: D(2026, 5, 20) }, attachTo: document.body })
    )
    expect(monthLabel(direct)).toBe('2026年5月')
    // 可解析字符串按本地时间解析
    const parsed = mountDec({ modelValue: '2026-12-25' })
    expect(day(parsed, '2026-12-25').attributes('data-selected')).toBe('')
    expect(headerText(parsed)).toBe('12月25日周五')
  })
})

describe('VtDatePicker 多选与区间', () => {
  it('multiple：逐个切换，emit Date[]，头部显示已选数量', async () => {
    const wrapper = mountDec({ multiple: true })
    await day(wrapper, '2026-12-10').trigger('click')
    await day(wrapper, '2026-12-12').trigger('click')
    let emitted = wrapper.emitted('update:modelValue') as Date[][][]
    expect(emitted[0]![0]!.map((d) => d.getDate())).toEqual([10])
    expect(emitted[1]![0]!.map((d) => d.getDate())).toEqual([10, 12])
    expect(day(wrapper, '2026-12-10').attributes('data-selected')).toBe('')
    expect(day(wrapper, '2026-12-12').attributes('data-selected')).toBe('')
    expect(headerText(wrapper)).toBe('已选 2 个')

    await day(wrapper, '2026-12-10').trigger('click')
    emitted = wrapper.emitted('update:modelValue') as Date[][][]
    expect(emitted).toHaveLength(3)
    expect(emitted[2]![0]!.map((d) => d.getDate())).toEqual([12])
    expect(day(wrapper, '2026-12-10').attributes('data-selected')).toBeUndefined()
    expect(headerText(wrapper)).toBe('12月12日周六')
  })

  it('multiple 数字上限：选满后未选日期禁用，取消选中后恢复可选', async () => {
    const wrapper = mountDec({ multiple: 2 })
    await day(wrapper, '2026-12-10').trigger('click')
    await day(wrapper, '2026-12-12').trigger('click')

    const other = day(wrapper, '2026-12-15')
    expect(other.attributes('data-disabled')).toBe('')
    expect(other.attributes('aria-disabled')).toBe('true')
    // 已选日期仍可点击取消
    expect(day(wrapper, '2026-12-10').attributes('data-disabled')).toBeUndefined()
    expect(day(wrapper, '2026-12-12').attributes('data-disabled')).toBeUndefined()

    const before = (wrapper.emitted('update:modelValue') as unknown[][]).length
    await other.trigger('click')
    expect((wrapper.emitted('update:modelValue') as unknown[][]).length).toBe(before)

    await day(wrapper, '2026-12-10').trigger('click')
    expect(day(wrapper, '2026-12-15').attributes('data-disabled')).toBeUndefined()
  })

  it('multiple="range"：两点确定区间（含中间日期），反向点击自动对齐', async () => {
    const wrapper = mountDec({ multiple: 'range' })
    await day(wrapper, '2026-12-10').trigger('click')
    await day(wrapper, '2026-12-13').trigger('click')

    const emitted = wrapper.emitted('update:modelValue') as Date[][][]
    expect(emitted).toHaveLength(2)
    expect(emitted[0]![0]!.map((d) => d.getDate())).toEqual([10])
    const range = emitted[1]![0]!
    expect(range.map((d) => d.getDate())).toEqual([10, 11, 12, 13])
    expect(range[0]!.getHours()).toBe(0)
    expect(range[3]!.getHours()).toBe(23)
    expect(range[3]!.getMinutes()).toBe(59)
    for (const d of [10, 11, 12, 13]) {
      expect(day(wrapper, `2026-12-${d}`).attributes('data-selected')).toBe('')
    }
    expect(headerText(wrapper)).toBe('已选 4 个')

    // 反向点击：先 13 后 10，输出仍从 10 到 13
    const reverse = mountDec({ multiple: 'range' })
    await day(reverse, '2026-12-13').trigger('click')
    await day(reverse, '2026-12-10').trigger('click')
    const revRange = (reverse.emitted('update:modelValue') as Date[][][])[1]![0]!
    expect(revRange.map((d) => d.getDate())).toEqual([10, 11, 12, 13])
    expect(revRange[0]!.getHours()).toBe(0)
    expect(revRange[3]!.getHours()).toBe(23)
  })

  it('multiple="range"：同一天点两次清空；区间完成后再点重新开始', async () => {
    const same = mountDec({ multiple: 'range' })
    await day(same, '2026-12-10').trigger('click')
    await day(same, '2026-12-10').trigger('click')
    const sameEmitted = same.emitted('update:modelValue') as Date[][][]
    expect(sameEmitted).toHaveLength(2)
    expect(sameEmitted[1]![0]).toEqual([])
    expect(
      dayButtons(same).filter((b) => b.attributes('data-selected') !== undefined)
    ).toHaveLength(0)
    expect(headerText(same)).toBe('请选择日期')

    const restart = mountDec({ multiple: 'range' })
    await day(restart, '2026-12-10').trigger('click')
    await day(restart, '2026-12-12').trigger('click')
    await day(restart, '2026-12-20').trigger('click')
    const emitted = restart.emitted('update:modelValue') as Date[][][]
    expect(emitted).toHaveLength(3)
    expect(emitted[2]![0]!.map((d) => d.getDate())).toEqual([20])
    for (const d of [10, 11, 12]) {
      expect(day(restart, `2026-12-${d}`).attributes('data-selected')).toBeUndefined()
    }
  })
})

describe('VtDatePicker min / max / allowedDates / disabled / readonly', () => {
  it('min / max 按天比较：越界日期禁用并禁用对应翻页按钮', async () => {
    const wrapper = mountDec({ min: D(2026, 12, 10), max: D(2026, 12, 20) })
    expect(day(wrapper, '2026-12-09').attributes('data-disabled')).toBe('')
    expect(day(wrapper, '2026-12-09').attributes('aria-disabled')).toBe('true')
    expect(day(wrapper, '2026-12-10').attributes('data-disabled')).toBeUndefined()
    expect(day(wrapper, '2026-12-20').attributes('data-disabled')).toBeUndefined()
    expect(day(wrapper, '2026-12-21').attributes('data-disabled')).toBe('')
    // 边界日带时分秒也只按天比较
    const timed = mountDec({ min: D(2026, 12, 10, 23, 59), max: D(2026, 12, 20, 0, 1) })
    expect(day(timed, '2026-12-10').attributes('data-disabled')).toBeUndefined()
    expect(day(timed, '2026-12-20').attributes('data-disabled')).toBeUndefined()

    expect(wrapper.find('[data-vt-part="date-picker-prev"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-vt-part="date-picker-next"]').attributes('disabled')).toBeDefined()

    await day(wrapper, '2026-12-09').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await day(wrapper, '2026-12-15').trigger('click')
    expect((wrapper.emitted('update:modelValue') as Date[][][]).length).toBe(1)
  })

  it('只有 min 时可后退，只有 max 时可前进', async () => {
    const withMin = mountDec({ min: D(2026, 12, 10), max: D(2027, 2, 1) })
    expect(withMin.find('[data-vt-part="date-picker-prev"]').attributes('disabled')).toBeDefined()
    expect(withMin.find('[data-vt-part="date-picker-next"]').attributes('disabled')).toBeUndefined()

    // 当前 2027-01：上一月（2026-12）含 min 边界 → 可后退；下一月（2027-02）超出 → 禁用
    const jan = mountDec({
      displayValue: D(2027, 1, 1),
      min: D(2026, 12, 10),
      max: D(2027, 1, 20)
    })
    expect(jan.find('[data-vt-part="date-picker-prev"]').attributes('disabled')).toBeUndefined()
    expect(jan.find('[data-vt-part="date-picker-next"]').attributes('disabled')).toBeDefined()
    await jan.find('[data-vt-part="date-picker-next"]').trigger('click')
    expect(monthLabel(jan)).toBe('2027年1月')

    await jan.find('[data-vt-part="date-picker-prev"]').trigger('click')
    expect(monthLabel(jan)).toBe('2026年12月')
  })

  it('allowedDates 数组：仅列表内日期可选；未选值时视图落到首个允许日期所在月', async () => {
    const wrapper = mountDec({ allowedDates: ['2026-12-05', '2026-12-06'] })
    const enabled = dayButtons(wrapper).filter((b) => b.attributes('data-disabled') === undefined)
    expect(enabled.map((b) => b.attributes('data-iso'))).toEqual(['2026-12-05', '2026-12-06'])
    await day(wrapper, '2026-12-07').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await day(wrapper, '2026-12-06').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)

    const anchored = track(mount(VtDatePicker, { props: { allowedDates: ['2026-10-05'] } }))
    expect(monthLabel(anchored)).toBe('2026年10月')
  })

  it('allowedDates 函数：按回调过滤可选日期', () => {
    const wrapper = mountDec({
      allowedDates: (date: Date) => date.getDay() === 1 || date.getDay() === 3
    })
    const enabled = dayButtons(wrapper)
      .filter((b) => b.attributes('data-disabled') === undefined)
      .map((b) => b.attributes('data-iso'))
    expect(enabled).toEqual([
      '2026-12-02',
      '2026-12-07',
      '2026-12-09',
      '2026-12-14',
      '2026-12-16',
      '2026-12-21',
      '2026-12-23',
      '2026-12-28',
      '2026-12-30'
    ])
  })

  it('disabled：全部日期与控件禁用，根元素带 data-disabled', async () => {
    const wrapper = mountDec({ disabled: true })
    expect(wrapper.find('.vt-date-picker').attributes('data-disabled')).toBe('')
    expect(wrapper.find('[data-vt-part="date-picker-grid"]').attributes('aria-disabled')).toBe(
      'true'
    )
    expect(dayButtons(wrapper).every((b) => b.attributes('aria-disabled') === 'true')).toBe(true)
    for (const part of [
      'date-picker-month-btn',
      'date-picker-mode-btn',
      'date-picker-prev',
      'date-picker-next'
    ]) {
      expect(wrapper.find(`[data-vt-part="${part}"]`).attributes('disabled')).toBeDefined()
    }
    await day(wrapper, '2026-12-15').trigger('click')
    await wrapper.find('[data-vt-part="date-picker-prev"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('update:month')).toBeUndefined()
    expect(monthLabel(wrapper)).toBe('2026年12月')
  })

  it('readonly：不可选日期但仍可翻页查看', async () => {
    const wrapper = mountDec({ readonly: true })
    expect(wrapper.find('.vt-date-picker').attributes('data-readonly')).toBe('')
    expect(wrapper.find('[data-vt-part="date-picker-grid"]').attributes('aria-readonly')).toBe(
      'true'
    )
    expect(day(wrapper, '2026-12-15').attributes('data-disabled')).toBeUndefined()
    await day(wrapper, '2026-12-15').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    const next = wrapper.find('[data-vt-part="date-picker-next"]')
    expect(next.attributes('disabled')).toBeUndefined()
    await next.trigger('click')
    expect(monthLabel(wrapper)).toBe('2027年1月')
  })
})

describe('VtDatePicker 月份与年份视图', () => {
  it('点击月份按钮切到月份视图，选月后自动回到月历并 emit update:viewMode / update:month', async () => {
    const wrapper = mountDec()
    const modeBtn = wrapper.find('[data-vt-part="date-picker-mode-btn"]')
    const monthBtn = wrapper.find('[data-vt-part="date-picker-month-btn"]')
    await monthBtn.trigger('click')

    expect(wrapper.emitted('update:viewMode')).toEqual([['months']])
    expect(wrapper.find('.vt-date-picker').attributes('data-view-mode')).toBe('months')
    expect(modeBtn.attributes('aria-expanded')).toBe('false')
    expect(modeBtn.attributes('aria-label')).toBe('切换年份视图')
    expect(wrapper.find('[data-vt-part="date-picker-grid"]').exists()).toBe(false)

    const options = wrapper.findAll('[data-vt-part="date-picker-month-option"]')
    expect(options.map((o) => o.text().trim())).toEqual([
      '1月',
      '2月',
      '3月',
      '4月',
      '5月',
      '6月',
      '7月',
      '8月',
      '9月',
      '10月',
      '11月',
      '12月'
    ])
    const selected = options.find((o) => o.attributes('data-selected') !== undefined)
    expect(selected?.text().trim()).toBe('12月')
    expect(selected?.attributes('aria-pressed')).toBe('true')
    expect(options.filter((o) => o.attributes('aria-pressed') === 'true')).toHaveLength(1)
    // 非月视图下上一月 / 下一月按钮禁用
    expect(wrapper.find('[data-vt-part="date-picker-prev"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-vt-part="date-picker-next"]').attributes('disabled')).toBeDefined()

    await options[2]!.trigger('click')
    expect(wrapper.emitted('update:viewMode')).toEqual([['months'], ['month']])
    expect(wrapper.emitted('update:month')).toEqual([[2]])
    expect(wrapper.find('.vt-date-picker').attributes('data-view-mode')).toBe('month')
    expect(wrapper.find('[data-vt-part="date-picker-grid"]').exists()).toBe(true)
    expect(monthLabel(wrapper)).toBe('2026年3月')
  })

  it('月份视图中点模式按钮进入年份视图，选年后回到月历并 emit update:year', async () => {
    const wrapper = mountDec()
    const modeBtn = wrapper.find('[data-vt-part="date-picker-mode-btn"]')
    await wrapper.find('[data-vt-part="date-picker-month-btn"]').trigger('click')
    await modeBtn.trigger('click')
    expect(wrapper.emitted('update:viewMode')).toEqual([['months'], ['year']])
    expect(wrapper.find('.vt-date-picker').attributes('data-view-mode')).toBe('year')
    expect(modeBtn.attributes('aria-label')).toBe('切换日历视图')
    expect(modeBtn.attributes('aria-expanded')).toBe('true')

    const years = wrapper.findAll('[data-vt-part="date-picker-year"]')
    // 默认范围：当前年 −100 … +52（2026 → 1926–2078）
    expect(years).toHaveLength(153)
    expect(years[0]!.text().trim()).toBe('1926年')
    expect(years[years.length - 1]!.text().trim()).toBe('2078年')
    const selected = wrapper.find('[data-vt-part="date-picker-year"][data-selected]')
    expect(selected.exists()).toBe(true)
    expect(selected.text().trim()).toBe('2026年')
    expect(selected.attributes('aria-pressed')).toBe('true')

    const target = years.find((y) => y.text().trim() === '2025年')!
    await target.trigger('click')
    expect(wrapper.emitted('update:viewMode')).toEqual([['months'], ['year'], ['month']])
    expect(wrapper.emitted('update:year')).toEqual([[2025]])
    expect(wrapper.find('.vt-date-picker').attributes('data-view-mode')).toBe('month')
    expect(monthLabel(wrapper)).toBe('2025年12月')
  })

  it('年份视图的范围受 min / max 约束，月视图越界月份禁用', async () => {
    const wrapper = mountDec({
      viewMode: 'year',
      min: D(2020, 6, 1),
      max: D(2030, 6, 1)
    })
    const years = wrapper.findAll('[data-vt-part="date-picker-year"]')
    expect(years.map((y) => y.text().trim())).toEqual([
      '2020年',
      '2021年',
      '2022年',
      '2023年',
      '2024年',
      '2025年',
      '2026年',
      '2027年',
      '2028年',
      '2029年',
      '2030年'
    ])

    const months = mountDec({
      viewMode: 'months',
      min: D(2026, 3, 15),
      max: D(2026, 9, 10)
    })
    const options = months.findAll('[data-vt-part="date-picker-month-option"]')
    const disabled = options
      .filter((o) => o.attributes('disabled') !== undefined)
      .map((o) => o.text().trim())
    expect(disabled).toEqual(['1月', '2月', '10月', '11月', '12月'])
    // 本月两项（3 月 / 9 月）允许
    expect(options[2]!.attributes('disabled')).toBeUndefined()
    expect(options[8]!.attributes('disabled')).toBeUndefined()
  })

  it('受控 viewMode：点击只 emit，不传回 prop 时视图不变', async () => {
    const wrapper = mountDec({ viewMode: 'months' })
    expect(wrapper.find('[data-vt-part="date-picker-month-option"]').exists()).toBe(true)
    const options = wrapper.findAll('[data-vt-part="date-picker-month-option"]')
    await options[2]!.trigger('click')
    expect(wrapper.emitted('update:viewMode')).toEqual([['month']])
    expect(wrapper.emitted('update:month')).toEqual([[2]])
    expect(wrapper.find('.vt-date-picker').attributes('data-view-mode')).toBe('months')

    await wrapper.setProps({ viewMode: 'month', month: 2 })
    expect(wrapper.find('.vt-date-picker').attributes('data-view-mode')).toBe('month')
    expect(monthLabel(wrapper)).toBe('2026年3月')
  })

  it('非月视图下头部变为可点击按钮，点击回到月历；年份视图中模式按钮切回月历', async () => {
    const wrapper = mountDec()
    await wrapper.find('[data-vt-part="date-picker-month-btn"]').trigger('click')
    expect(wrapper.find('.vt-date-picker').attributes('data-view-mode')).toBe('months')
    const headerBtn = wrapper.find('[data-vt-part="date-picker-header"] button[data-clickable]')
    expect(headerBtn.exists()).toBe(true)
    await headerBtn.trigger('click')
    expect(wrapper.emitted('update:viewMode')).toEqual([['months'], ['month']])
    expect(wrapper.find('.vt-date-picker').attributes('data-view-mode')).toBe('month')
    // 月视图下头部不可点击
    expect(wrapper.find('[data-vt-part="date-picker-header"] button').exists()).toBe(false)

    const yearView = mountDec()
    await yearView.find('[data-vt-part="date-picker-mode-btn"]').trigger('click')
    expect(yearView.find('.vt-date-picker').attributes('data-view-mode')).toBe('year')
    await yearView.find('[data-vt-part="date-picker-mode-btn"]').trigger('click')
    expect(yearView.emitted('update:viewMode')).toEqual([['year'], ['month']])
    expect(yearView.find('.vt-date-picker').attributes('data-view-mode')).toBe('month')
  })
})

describe('VtDatePicker 翻页', () => {
  it('上一月 / 下一月跨年时依次 emit update:year 与 update:month', async () => {
    const wrapper = mountDec({ displayValue: D(2026, 1, 15) })
    await wrapper.find('[data-vt-part="date-picker-prev"]').trigger('click')
    expect(wrapper.emitted('update:year')).toEqual([[2025]])
    expect(wrapper.emitted('update:month')).toEqual([[11]])
    expect(monthLabel(wrapper)).toBe('2025年12月')

    // 下一月从 12 月跨到次年 1 月
    const dec = mountDec()
    await dec.find('[data-vt-part="date-picker-next"]').trigger('click')
    expect(dec.emitted('update:year')).toEqual([[2027]])
    expect(dec.emitted('update:month')).toEqual([[0]])
    expect(monthLabel(dec)).toBe('2027年1月')
    expect(day(dec, '2027-01-31').exists()).toBe(true)
  })

  it('受控 month / year：翻页只 emit，不回写 prop 时视图不变', async () => {
    const wrapper = mountDec({ month: 11, year: 2026 })
    await wrapper.find('[data-vt-part="date-picker-next"]').trigger('click')
    expect(wrapper.emitted('update:year')).toEqual([[2027]])
    expect(wrapper.emitted('update:month')).toEqual([[0]])
    expect(monthLabel(wrapper)).toBe('2026年12月')
    await wrapper.setProps({ month: 0, year: 2027 })
    expect(monthLabel(wrapper)).toBe('2027年1月')
  })
})

describe('VtDatePicker 周与星期配置', () => {
  it('firstDayOfWeek 与 locale 决定首日与星期名', () => {
    const sunday = mountDec({ firstDayOfWeek: 0 })
    expect(sunday.findAll('[role="columnheader"]').map((h) => h.text())).toEqual([
      '日',
      '一',
      '二',
      '三',
      '四',
      '五',
      '六'
    ])
    expect(day(sunday, '2026-12-01').exists()).toBe(true)
    // 周日首日：12/1 在第 1 行第 3 列（11/29、11/30 为相邻月）
    const firstRowCells = sunday.findAll('[role="row"]')[1]!.findAll('[role="gridcell"]')
    expect(firstRowCells[2]!.find('[data-iso="2026-12-01"]').exists()).toBe(true)

    const en = mountDec({ locale: 'en-US' })
    expect(en.findAll('[role="columnheader"]').map((h) => h.text())).toEqual([
      'S',
      'M',
      'T',
      'W',
      'T',
      'F',
      'S'
    ])
    expect(monthLabel(en)).toBe('December 2026')
    expect(day(en, '2026-12-25').attributes('aria-label')).toBe('Friday, December 25, 2026')

    // 字符串形式也接受
    const stringFirst = mountDec({ firstDayOfWeek: '6' })
    expect(stringFirst.findAll('[role="columnheader"]').map((h) => h.text())).toEqual([
      '六',
      '日',
      '一',
      '二',
      '三',
      '四',
      '五'
    ])
  })

  it('weekdays 过滤：只显示指定星期列', () => {
    const wrapper = mountDec({ weekdays: [1, 2, 3, 4, 5] })
    expect(wrapper.findAll('[role="columnheader"]').map((h) => h.text())).toEqual([
      '一',
      '二',
      '三',
      '四',
      '五'
    ])
    // static 6 行 × 5 列；相邻月 11/30 默认隐藏，首个可见按钮是 12/1（周二）
    expect(gridcells(wrapper)).toHaveLength(30)
    const buttons = dayButtons(wrapper)
    expect(buttons[0]!.attributes('data-iso')).toBe('2026-12-01')
    expect(buttons[3]!.attributes('data-iso')).toBe('2026-12-04')
    expect(buttons[4]!.attributes('data-iso')).toBe('2026-12-07')
    expect(
      buttons.every((b) => {
        const d = new Date(b.attributes('data-iso')!).getDay()
        return d >= 1 && d <= 5
      })
    ).toBe(true)
    expect(
      (wrapper.find('.vt-date-picker').element as HTMLElement).style.getPropertyValue(
        '--vt-date-picker-columns'
      )
    ).toBe('5')
  })

  it('hideWeekdays 隐藏表头行，showAdjacentMonths 显示相邻月并可选', async () => {
    const hidden = mountDec({ hideWeekdays: true })
    expect(hidden.findAll('[role="columnheader"]')).toHaveLength(0)
    expect(hidden.findAll('[role="row"]')).toHaveLength(6)
    expect(dayButtons(hidden)).toHaveLength(31)

    const adjacent = mountDec({ showAdjacentMonths: true })
    const buttons = dayButtons(adjacent)
    expect(buttons).toHaveLength(42)
    expect(buttons[0]!.attributes('data-iso')).toBe('2026-11-30')
    expect(buttons[0]!.attributes('data-adjacent')).toBe('')
    expect(day(adjacent, '2026-12-01').attributes('data-adjacent')).toBeUndefined()
    expect(wrapperGridHiddenCount(adjacent)).toBe(0)

    // 选择相邻月日期后视图跳到该月
    await day(adjacent, '2026-11-30').trigger('click')
    expect(monthLabel(adjacent)).toBe('2026年11月')
    expect(day(adjacent, '2026-11-30').attributes('data-selected')).toBe('')
    expect(day(adjacent, '2026-11-30').attributes('data-adjacent')).toBeUndefined()
    expect(headerText(adjacent)).toBe('11月30日周一')
  })
})

function wrapperGridHiddenCount(wrapper: VueWrapper): number {
  return wrapper.findAll('[role="gridcell"][data-hidden]').length
}

describe('VtDatePicker 键盘导航', () => {
  const activeIso = () => document.activeElement?.getAttribute('data-iso') ?? null

  function mountKeyboard(props: Record<string, unknown> = {}) {
    return mountDec({ modelValue: D(2026, 12, 10), ...props })
  }

  it('roving tabindex：选中日期可 Tab 聚焦，其余为 -1；focus 后焦点项成为唯一 tabindex=0', async () => {
    const wrapper = mountKeyboard()
    expect(day(wrapper, '2026-12-10').attributes('tabindex')).toBe('0')
    expect(day(wrapper, '2026-12-11').attributes('tabindex')).toBe('-1')
    expect(dayButtons(wrapper).filter((b) => b.attributes('tabindex') === '0')).toHaveLength(1)

    await day(wrapper, '2026-12-11').trigger('focus')
    expect(day(wrapper, '2026-12-11').attributes('tabindex')).toBe('0')
    expect(day(wrapper, '2026-12-10').attributes('tabindex')).toBe('-1')
  })

  it('方向键移动焦点：左右逐日（跳过滤掉的星期）、上下跨周', async () => {
    const wrapper = mountKeyboard()
    await day(wrapper, '2026-12-10').trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-11')
    expect(day(wrapper, '2026-12-11').attributes('tabindex')).toBe('0')

    await day(wrapper, '2026-12-11').trigger('keydown', { key: 'ArrowLeft' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-10')

    await day(wrapper, '2026-12-10').trigger('keydown', { key: 'ArrowDown' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-17')

    await day(wrapper, '2026-12-17').trigger('keydown', { key: 'ArrowUp' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-10')
  })

  it('Home / End 跳到可见周首尾（周一起始）', async () => {
    const wrapper = mountKeyboard()
    // 2026-12-10 周四所在可见周：12-07（周一）… 12-13（周日）
    await day(wrapper, '2026-12-10').trigger('keydown', { key: 'Home' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-07')

    await day(wrapper, '2026-12-07').trigger('keydown', { key: 'End' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-13')
  })

  it('PageUp / PageDown 切月（+Shift 切年）并切到目标月视图', async () => {
    const wrapper = mountKeyboard()
    await day(wrapper, '2026-12-10').trigger('keydown', { key: 'PageDown' })
    await flushPromises()
    expect(activeIso()).toBe('2027-01-10')
    expect(monthLabel(wrapper)).toBe('2027年1月')

    await day(wrapper, '2027-01-10').trigger('keydown', { key: 'PageUp' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-10')
    expect(monthLabel(wrapper)).toBe('2026年12月')

    await day(wrapper, '2026-12-10').trigger('keydown', { key: 'PageDown', shiftKey: true })
    await flushPromises()
    expect(activeIso()).toBe('2027-12-10')
    expect(monthLabel(wrapper)).toBe('2027年12月')

    await day(wrapper, '2027-12-10').trigger('keydown', { key: 'PageUp', shiftKey: true })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-10')
    expect(monthLabel(wrapper)).toBe('2026年12月')
  })

  it('月末切月时日期收敛到目标月最后一天；跨到相邻月时视图跟随', async () => {
    const jan31 = track(
      mount(VtDatePicker, { props: { modelValue: D(2026, 1, 31) }, attachTo: document.body })
    )
    expect(monthLabel(jan31)).toBe('2026年1月')
    await day(jan31, '2026-01-31').trigger('keydown', { key: 'PageDown' })
    await flushPromises()
    expect(activeIso()).toBe('2026-02-28')

    const dec1 = mountKeyboard({ modelValue: D(2026, 12, 1) })
    await day(dec1, '2026-12-01').trigger('keydown', { key: 'ArrowLeft' })
    await flushPromises()
    expect(activeIso()).toBe('2026-11-30')
    expect(monthLabel(dec1)).toBe('2026年11月')
  })

  it('weekdays 过滤后方向键跳过被隐藏的星期', async () => {
    const wrapper = mountKeyboard({ weekdays: [1, 3, 5] })
    // 2026-12-10 是周四（被过滤，但仍是当前月第一天可选中的 tabbable? 选中日期优先）
    // 选中日期被过滤时不参与网格，tabbable 回落到首个非相邻可见日期
    await day(wrapper, '2026-12-02').trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-04')
    await day(wrapper, '2026-12-04').trigger('keydown', { key: 'ArrowDown' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-11')
  })

  it('disabled 时不响应键盘；readonly 仍可键盘移动焦点', async () => {
    const disabled = mountKeyboard({ disabled: true })
    // disabled 下选中日期仍在网格里但没有事件效果（按钮正常渲染）
    await day(disabled, '2026-12-10').trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect(day(disabled, '2026-12-10').attributes('tabindex')).toBe('0')
    expect(monthLabel(disabled)).toBe('2026年12月')

    const readonly = mountKeyboard({ readonly: true })
    await day(readonly, '2026-12-10').trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect(activeIso()).toBe('2026-12-11')
  })
})

describe('VtDatePicker 插槽、SSR 与无障碍', () => {
  it('title / header / actions 插槽', () => {
    const wrapper = mountDec(
      {},
      {
        title: () => h('strong', { 'data-custom': 'title' }, '自定义标题'),
        header: ({ header }: { header: string }) =>
          h('em', { 'data-custom': 'header' }, `[${header}]`),
        actions: () => h('button', { 'data-custom': 'action' }, '确定')
      }
    )
    expect(wrapper.find('[data-custom="title"]').text()).toBe('自定义标题')
    expect(wrapper.find('[data-custom="header"]').text()).toBe('[请选择日期]')
    expect(wrapper.find('[data-vt-part="date-picker-actions"]').exists()).toBe(true)
    expect(wrapper.find('[data-custom="action"]').text()).toBe('确定')
  })

  it('SSR 一次性 renderToString 输出日历结构、选中与格式化文案', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(VtDatePicker, {
            modelValue: new Date(2026, 11, 25),
            color: 'success',
            elevation: 3,
            showWeek: true
          })
      })
    )
    expect(html).toContain('data-vt-part="date-picker"')
    expect(html).toContain('data-view-mode="month"')
    expect(html).toContain('data-show-week')
    expect(html).toContain('2026年12月')
    expect(html).toContain('data-iso="2026-12-25"')
    expect(html).toContain('data-selected')
    expect(html).toContain('12月25日周五')
    expect(html).toContain('data-vt-part="date-picker-week-number"')
    expect(html).toContain('--vt-date-picker-elevation:var(--vt-elevation-3)')
    expect(html).toContain('--vt-date-picker-accent:var(--vt-color-success)')
  })

  it('axe 无障碍检查：月历 / 月份视图 / 年份视图均无违规', async () => {
    const wrapper = mountDec({ modelValue: D(2026, 12, 25), showWeek: true })
    const axeRules = { rules: { region: { enabled: false } } }
    expect(await axe(wrapper.find('.vt-date-picker').element, axeRules)).toHaveNoViolations()

    await wrapper.setProps({ viewMode: 'months' })
    expect(await axe(wrapper.find('.vt-date-picker').element, axeRules)).toHaveNoViolations()

    await wrapper.setProps({ viewMode: 'year' })
    expect(await axe(wrapper.find('.vt-date-picker').element, axeRules)).toHaveNoViolations()
  })
})
