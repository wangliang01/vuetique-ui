import { describe, expect, it } from 'vitest'
import {
  SelectingTimes,
  convert12to24,
  convert24to12,
  formatTimeValue,
  pad,
  parseTime,
  parseTimeLimit,
  toAllowedFn
} from '../src/utils/time'

describe('time 工具：格式化与 12/24 小时互转', () => {
  it('pad 补零', () => {
    expect(pad(3)).toBe('03')
    expect(pad(30)).toBe('30')
    expect(pad(7, 3)).toBe('007')
    expect(pad('9')).toBe('09')
  })

  it('convert24to12：0 → 12，12 → 12，13 → 1，23 → 11', () => {
    expect(convert24to12(0)).toBe(12)
    expect(convert24to12(1)).toBe(1)
    expect(convert24to12(11)).toBe(11)
    expect(convert24to12(12)).toBe(12)
    expect(convert24to12(13)).toBe(1)
    expect(convert24to12(23)).toBe(11)
  })

  it('convert12to24 按上下午换算', () => {
    expect(convert12to24(12, 'am')).toBe(0)
    expect(convert12to24(12, 'pm')).toBe(12)
    expect(convert12to24(1, 'am')).toBe(1)
    expect(convert12to24(1, 'pm')).toBe(13)
    expect(convert12to24(11, 'am')).toBe(11)
    expect(convert12to24(11, 'pm')).toBe(23)
  })
})

describe('time 工具：parseTime', () => {
  it('空值返回全 null + am', () => {
    expect(parseTime(null)).toEqual({ hour: null, minute: null, second: null, period: 'am' })
    expect(parseTime(undefined)).toEqual({ hour: null, minute: null, second: null, period: 'am' })
    expect(parseTime('')).toEqual({ hour: null, minute: null, second: null, period: 'am' })
  })

  it('解析 24 小时制字符串 HH:mm / HH:mm:ss（秒缺省为 0），时段由小时决定', () => {
    expect(parseTime('14:30')).toEqual({ hour: 14, minute: 30, second: 0, period: 'pm' })
    expect(parseTime('09:05')).toEqual({ hour: 9, minute: 5, second: 0, period: 'am' })
    expect(parseTime('00:00')).toEqual({ hour: 0, minute: 0, second: 0, period: 'am' })
    expect(parseTime('12:00')).toEqual({ hour: 12, minute: 0, second: 0, period: 'pm' })
    expect(parseTime('14:30:45')).toEqual({ hour: 14, minute: 30, second: 45, period: 'pm' })
    expect(parseTime(' 08:07 ')).toEqual({ hour: 8, minute: 7, second: 0, period: 'am' })
  })

  it('解析带 am/pm 的 12 小时制字符串（大小写与前后空格不敏感）', () => {
    expect(parseTime('9:05 pm')).toEqual({ hour: 21, minute: 5, second: 0, period: 'pm' })
    expect(parseTime('9:05PM')).toEqual({ hour: 21, minute: 5, second: 0, period: 'pm' })
    expect(parseTime('12:00 am')).toEqual({ hour: 0, minute: 0, second: 0, period: 'am' })
    expect(parseTime('12:30 pm')).toEqual({ hour: 12, minute: 30, second: 0, period: 'pm' })
    expect(parseTime('12:30 am')).toEqual({ hour: 0, minute: 30, second: 0, period: 'am' })
    expect(parseTime('7:00 am')).toEqual({ hour: 7, minute: 0, second: 0, period: 'am' })
  })

  it('Date 取本地时分秒；非法字符串与非法 Date 返回全 null', () => {
    expect(parseTime(new Date(2026, 0, 1, 14, 5, 9))).toEqual({
      hour: 14,
      minute: 5,
      second: 9,
      period: 'pm'
    })
    expect(parseTime(new Date(2026, 0, 1, 0, 5, 9)).period).toBe('am')
    expect(new Date('invalid')).toBeInstanceOf(Date)
    const invalid = parseTime(new Date('invalid'))
    expect(invalid.hour).toBeNull()
    expect(invalid.minute).toBeNull()
    expect(invalid.second).toBeNull()
    const bad = parseTime('not-a-time')
    expect(bad.hour).toBeNull()
    expect(bad.minute).toBeNull()
  })
})

describe('time 工具：formatTimeValue / toAllowedFn / parseTimeLimit', () => {
  it('formatTimeValue 按需输出秒；任一段缺失返回 null', () => {
    expect(formatTimeValue(9, 5, null)).toBe('09:05')
    expect(formatTimeValue(9, 5, 30)).toBe('09:05')
    expect(formatTimeValue(9, 5, 7, true)).toBe('09:05:07')
    expect(formatTimeValue(14, 30, 0, true)).toBe('14:30:00')
    expect(formatTimeValue(9, null, null)).toBeNull()
    expect(formatTimeValue(null, 5, null)).toBeNull()
    expect(formatTimeValue(9, 5, null, true)).toBeNull()
  })

  it('toAllowedFn：数组 / 函数 / 未传', () => {
    const fromArray = toAllowedFn([0, 15, 30])!
    expect(fromArray(15)).toBe(true)
    expect(fromArray(20)).toBe(false)
    const fromFn = toAllowedFn((v: number) => v % 2 === 0)!
    expect(fromFn(4)).toBe(true)
    expect(fromFn(3)).toBe(false)
    expect(toAllowedFn(undefined)).toBeUndefined()
    expect(toAllowedFn(null)).toBeUndefined()
  })

  it('parseTimeLimit 解析 HH:mm / HH:mm:ss', () => {
    expect(parseTimeLimit('08:30')).toEqual([8, 30, 0])
    expect(parseTimeLimit('08:30:15')).toEqual([8, 30, 15])
    expect(parseTimeLimit('18:00')).toEqual([18, 0, 0])
    expect(parseTimeLimit(undefined)).toBeNull()
    expect(parseTimeLimit('')).toBeNull()
    expect(parseTimeLimit('8')).toBeNull()
    expect(parseTimeLimit('ab:cd')).toBeNull()
  })

  it('SelectingTimes 与 Vuetify 取值一致', () => {
    expect(SelectingTimes).toEqual({ Hour: 1, Minute: 2, Second: 3 })
  })
})
