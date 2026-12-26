/**
 * 时间选择器工具：解析 / 格式化 / 12·24 小时互转 / 允许值过滤。
 *
 * 语义对齐 Vuetify 3.6 labs VTimePicker（setInputData / genValue / convert24to12 / convert12to24）。
 * modelValue 统一用 24 小时制 `HH:mm`（useSeconds 时 `HH:mm:ss`）；format 只影响界面显示。
 */

export type TimeFormat = 'ampm' | '24hr'
export type TimePeriod = 'am' | 'pm'

/** 正在选择的段：1=小时 2=分钟 3=秒（对齐 Vuetify SelectingTimes） */
export const SelectingTimes = { Hour: 1, Minute: 2, Second: 3 } as const
export type SelectingTime = (typeof SelectingTimes)[keyof typeof SelectingTimes]

export interface ParsedTime {
  hour: number | null
  minute: number | null
  second: number | null
  period: TimePeriod
}

export type AllowedTime = number[] | ((value: number) => boolean)

export function pad(value: number | string, length = 2): string {
  return String(value).padStart(length, '0')
}

export function convert24to12(hour: number): number {
  return hour ? ((hour - 1) % 12) + 1 : 12
}

export function convert12to24(hour: number, period: TimePeriod): number {
  return (hour % 12) + (period === 'pm' ? 12 : 0)
}

/** v-model → 时 / 分 / 秒（24 小时制）。接受 `HH:mm`、`HH:mm:ss`、`h:mm am`、`h:mm pm` 与 Date */
export function parseTime(value: unknown): ParsedTime {
  if (value == null || value === '') {
    return { hour: null, minute: null, second: null, period: 'am' }
  }
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return { hour: null, minute: null, second: null, period: 'am' }
    }
    const hour = value.getHours()
    return {
      hour,
      minute: value.getMinutes(),
      second: value.getSeconds(),
      period: hour < 12 ? 'am' : 'pm'
    }
  }
  // am/pm 前允许一个空格（Vuetify 的正则不允许，这里做一点输入容错）
  const match = String(value)
    .trim()
    .toLowerCase()
    .match(/^(\d+):(\d+)(:(\d+))?\s*([ap]m)?$/)
  if (!match) return { hour: null, minute: null, second: null, period: 'am' }
  const [, rawHour, rawMinute, , rawSecond, rawPeriod] = match
  const period: TimePeriod = rawPeriod === 'pm' ? 'pm' : 'am'
  const hour = rawPeriod ? convert12to24(parseInt(rawHour!, 10), period) : parseInt(rawHour!, 10)
  return {
    hour,
    minute: parseInt(rawMinute!, 10),
    second: parseInt(rawSecond || '0', 10),
    period: hour < 12 ? 'am' : 'pm'
  }
}

/** 拼出 `HH:mm` / `HH:mm:ss`；任一段缺失返回 null */
export function formatTimeValue(
  hour: number | null,
  minute: number | null,
  second: number | null,
  useSeconds = false
): string | null {
  if (hour == null || minute == null || (useSeconds && second == null)) return null
  return `${pad(hour)}:${pad(minute)}${useSeconds ? `:${pad(second ?? 0)}` : ''}`
}

/** 数组或函数 → 回调；未传返回 undefined（表示不限制） */
export function toAllowedFn(
  allowed: AllowedTime | undefined | null
): ((value: number) => boolean) | undefined {
  if (Array.isArray(allowed)) return (value) => allowed.includes(value)
  return typeof allowed === 'function' ? allowed : undefined
}

/** 解析 min / max 字符串（`HH:mm` 或 `HH:mm:ss`）为 [时, 分, 秒]；空或无法解析返回 null */
export function parseTimeLimit(value: string | undefined | null): [number, number, number] | null {
  if (!value) return null
  const parts = value.split(':').map(Number)
  if (parts.length < 2 || parts.some((part) => !Number.isFinite(part))) return null
  return [parts[0]!, parts[1]!, parts[2] ?? 0]
}
