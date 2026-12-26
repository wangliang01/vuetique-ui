import { describe, expect, it } from 'vitest'
import {
  addDays,
  endOfDay,
  endOfMonth,
  firstDayOfWeekForLocale,
  formatDate,
  getDiffDays,
  getMonthWeeks,
  getWeekArray,
  getWeekNumber,
  getWeekdays,
  isAfterDay,
  isSameDay,
  isSameMonth,
  parseDate,
  parseDateInput,
  resolveFirstDayOfWeek,
  startOfDay,
  startOfMonth,
  toDateArray,
  toISODate
} from '../src/utils/date'

describe('date 工具：解析与归一', () => {
  it('parseDate 接受 Date（拷贝）、时间戳与 YYYY-MM-DD（本地时间），非法值返回 null', () => {
    const source = new Date(2026, 11, 25, 10, 30)
    const copy = parseDate(source)!
    expect(copy).not.toBe(source)
    expect(copy.getTime()).toBe(source.getTime())

    const timestamp = new Date(2026, 0, 5).getTime()
    expect(toISODate(parseDate(timestamp)!)).toBe('2026-01-05')

    const iso = parseDate('2026-12-25')!
    expect([iso.getFullYear(), iso.getMonth(), iso.getDate(), iso.getHours()]).toEqual([
      2026, 11, 25, 0
    ])

    expect(parseDate('2026-1-5')).not.toBeNull()
    expect(parseDate('2026-02-31')).toBeNull()
    expect(parseDate('not a date')).toBeNull()
    expect(parseDate('')).toBeNull()
    expect(parseDate(null)).toBeNull()
    expect(parseDate(new Date('invalid'))).toBeNull()
  })

  it('parseDateInput 支持多种手输格式并拒绝非法日期', () => {
    const dates = ['2026-12-25', '2026/12/25', '2026.12.25', '2026年12月25日', ' 2026/1/5 '].map(
      parseDateInput
    )
    expect(dates.map((d) => (d ? toISODate(d) : null))).toEqual([
      '2026-12-25',
      '2026-12-25',
      '2026-12-25',
      '2026-12-25',
      '2026-01-05'
    ])
    expect(parseDateInput('2026-02-31')).toBeNull()
    expect(parseDateInput('2026-13-01')).toBeNull()
    expect(parseDateInput('hello')).toBeNull()
    expect(parseDateInput('   ')).toBeNull()
  })

  it('toDateArray 归一单值、数组并过滤非法项', () => {
    const date = new Date(2026, 11, 25)
    expect(toDateArray(date)).toEqual([date])
    expect(toDateArray([date, 'bad', null, '2026-01-02']).map(toISODate)).toEqual([
      '2026-12-25',
      '2026-01-02'
    ])
    expect(toDateArray(null)).toEqual([])
    expect(toDateArray(undefined)).toEqual([])
  })

  it('toISODate 输出本地 YYYY-MM-DD', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(toISODate(new Date(998, 0, 1))).toBe('998-01-01')
  })
})

describe('date 工具：日期运算与比较', () => {
  it('startOfDay / endOfDay / startOfMonth / endOfMonth / addDays', () => {
    const date = new Date(2026, 11, 25, 13, 45, 30, 123)
    expect(toISODate(startOfDay(date))).toBe('2026-12-25')
    expect(startOfDay(date).getHours()).toBe(0)
    expect(endOfDay(date).getHours()).toBe(23)
    expect(endOfDay(date).getMinutes()).toBe(59)

    expect(toISODate(startOfMonth(date))).toBe('2026-12-01')
    expect(toISODate(endOfMonth(date))).toBe('2026-12-31')
    expect(toISODate(endOfMonth(new Date(2024, 1, 10)))).toBe('2024-02-29')
    expect(toISODate(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01')
    expect(toISODate(addDays(new Date(2026, 0, 1), -1))).toBe('2025-12-31')
  })

  it('isSameDay / isSameMonth / isAfterDay 按本地日历日比较（忽略时分秒）', () => {
    const morning = new Date(2026, 11, 25, 1, 0)
    const evening = new Date(2026, 11, 25, 23, 59)
    expect(isSameDay(morning, evening)).toBe(true)
    expect(isSameDay(morning, new Date(2026, 11, 26))).toBe(false)

    expect(isSameMonth(new Date(2026, 11, 1), new Date(2026, 11, 31))).toBe(true)
    expect(isSameMonth(new Date(2026, 11, 31), new Date(2027, 0, 1))).toBe(false)

    expect(isAfterDay(new Date(2026, 11, 26), new Date(2026, 11, 25, 20))).toBe(true)
    expect(isAfterDay(new Date(2026, 11, 25, 23), new Date(2026, 11, 25, 1))).toBe(false)
  })

  it('getDiffDays 计算整天差', () => {
    expect(getDiffDays(new Date(2026, 11, 25), new Date(2026, 11, 25, 23))).toBe(0)
    expect(getDiffDays(new Date(2026, 11, 28), new Date(2026, 11, 25))).toBe(3)
    expect(getDiffDays(new Date(2026, 11, 25), new Date(2026, 11, 28))).toBe(-3)
    expect(getDiffDays(new Date(2026, 2, 1), new Date(2026, 1, 27))).toBe(2)
  })
})

describe('date 工具：周与月历', () => {
  it('firstDayOfWeekForLocale 覆盖 zh-CN（周一）与 en-US（周日）等常见地区', () => {
    expect(firstDayOfWeekForLocale('zh-CN')).toBe(1)
    expect(firstDayOfWeekForLocale('zh')).toBe(1)
    expect(firstDayOfWeekForLocale('en-US')).toBe(0)
    expect(firstDayOfWeekForLocale('ja-JP')).toBe(0)
    expect(firstDayOfWeekForLocale('fr-FR')).toBe(1)
    expect(firstDayOfWeekForLocale('ar-AE')).toBe(6)
    expect(firstDayOfWeekForLocale('xx-ZZ')).toBe(0)
  })

  it('resolveFirstDayOfWeek：显式数字 / 数字字符串优先，非法值回退 locale', () => {
    expect(resolveFirstDayOfWeek(0, 'zh-CN')).toBe(0)
    expect(resolveFirstDayOfWeek('3', 'zh-CN')).toBe(3)
    expect(resolveFirstDayOfWeek(undefined, 'zh-CN')).toBe(1)
    expect(resolveFirstDayOfWeek(undefined, 'en-US')).toBe(0)
    expect(resolveFirstDayOfWeek(9, 'zh-CN')).toBe(1)
    expect(resolveFirstDayOfWeek('abc', 'en-US')).toBe(0)
  })

  it('getWeekdays 按起始日输出 narrow / long 星期名', () => {
    expect(getWeekdays('zh-CN', 1)).toEqual(['一', '二', '三', '四', '五', '六', '日'])
    expect(getWeekdays('zh-CN', 1, 'long')).toEqual([
      '星期一',
      '星期二',
      '星期三',
      '星期四',
      '星期五',
      '星期六',
      '星期日'
    ])
    expect(getWeekdays('en-US', 0)).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S'])
    expect(getWeekdays('zh-CN', 0)).toEqual(['日', '一', '二', '三', '四', '五', '六'])
  })

  it('getWeekArray 生成带相邻月日期的周数组（2026-12 周一起始）', () => {
    const weeks = getWeekArray(new Date(2026, 11, 1), 1)
    expect(weeks).toHaveLength(5)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    expect(toISODate(weeks[0]![0]!)).toBe('2026-11-30')
    // 每行都是周一 … 周日
    expect(weeks.every((week) => week[0]!.getDay() === 1 && week[6]!.getDay() === 0)).toBe(true)
    expect(toISODate(weeks[1]![0]!)).toBe('2026-12-07')
    expect(toISODate(weeks[4]![6]!)).toBe('2027-01-03')
  })

  it('getMonthWeeks：static 补齐 6 周（42 天），dynamic 按需', () => {
    const month = new Date(2026, 11, 1)
    const dynamic = getMonthWeeks(month, 1, 'dynamic')
    expect(dynamic).toHaveLength(5)

    const staticWeeks = getMonthWeeks(month, 1, 'static')
    expect(staticWeeks).toHaveLength(6)
    const days = staticWeeks.flat()
    expect(days).toHaveLength(42)
    expect(toISODate(days[41]!)).toBe('2027-01-10')

    // 2024-01 五周 + 周一：static 补一周
    expect(getMonthWeeks(new Date(2024, 0, 1), 1, 'dynamic')).toHaveLength(5)
    expect(getMonthWeeks(new Date(2024, 0, 1), 1, 'static')).toHaveLength(6)
  })

  it('getWeekNumber 与 Vuetify getWeek 一致', () => {
    expect(getWeekNumber(new Date(2026, 0, 1))).toBe(1)
    expect(getWeekNumber(new Date(2026, 0, 8))).toBe(2)
    expect(getWeekNumber(new Date(2026, 11, 31))).toBe(53)
  })
})

describe('date 工具：formatDate', () => {
  it('zh-CN 各格式名输出', () => {
    const date = new Date(2026, 11, 25)
    expect(formatDate(date, 'keyboardDate')).toBe('2026/12/25')
    expect(formatDate(date, 'normalDateWithWeekday')).toBe('12月25日周五')
    expect(formatDate(date, 'fullDateWithWeekday')).toBe('2026年12月25日星期五')
    expect(formatDate(date, 'monthAndYear')).toBe('2026年12月')
    expect(formatDate(date, 'month')).toBe('十二月')
    expect(formatDate(date, 'monthShort')).toBe('12月')
    expect(formatDate(date, 'year')).toBe('2026年')
    expect(formatDate(date, 'dayOfMonth')).toBe('25')
    expect(formatDate(date, 'weekday')).toBe('星期五')
  })

  it('en-US 与自定义 locale', () => {
    const date = new Date(2026, 11, 25)
    expect(formatDate(date, 'keyboardDate', 'en-US')).toBe('12/25/2026')
    expect(formatDate(date, 'monthAndYear', 'en-US')).toBe('December 2026')
    expect(formatDate(new Date(2026, 0, 5), 'keyboardDate', 'zh-CN')).toBe('2026/01/05')
  })
})
