/**
 * 日期选择器工具：解析 / 格式化 / 日期运算 / 月历周网格 / 周数。
 *
 * 全部使用原生 Date（本地时区），关键语义对齐 Vuetify 3.6 默认适配器 VuetifyDateAdapter：
 *   - `YYYY-MM-DD` 按本地时间解析（不经过 UTC，避免时区偏移一天）
 *   - 月历网格带前导 / 尾随相邻月日期，`static` 补齐 6 行 × 7 列
 *   - 格式化名称沿用 Vuetify（keyboardDate / normalDateWithWeekday / monthAndYear …）
 */

export type DateValue = Date | string | number

export type DateFormatName =
  | 'keyboardDate'
  | 'normalDateWithWeekday'
  | 'fullDateWithWeekday'
  | 'monthAndYear'
  | 'month'
  | 'monthShort'
  | 'year'
  | 'dayOfMonth'
  | 'weekday'

const ISO_DATE = /^([12]\d{3})-([1-9]|0[1-9]|1[0-2])-([1-9]|0[1-9]|[12]\d|3[01])$/

export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime())
}

/**
 * 转成 Date：Date 拷贝一份、数字按时间戳、`YYYY-MM-DD` 按本地时间、其余字符串交给 Date.parse。
 * 无法解析返回 null。
 */
export function parseDate(value: unknown): Date | null {
  if (value == null || value === '') return null
  if (value instanceof Date) return isValidDate(value) ? new Date(value.getTime()) : null
  if (typeof value === 'number') {
    const date = new Date(value)
    return isValidDate(date) ? date : null
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const iso = ISO_DATE.exec(trimmed)
    if (iso) {
      const year = Number(iso[1])
      const month = Number(iso[2])
      const day = Number(iso[3])
      const date = new Date(year, month - 1, day)
      // 拒绝 JS 自动进位的非法日期（如 2026-02-31）
      return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
        ? date
        : null
    }
    const timestamp = Date.parse(trimmed)
    return Number.isNaN(timestamp) ? null : new Date(timestamp)
  }
  return null
}

/** 把 v-model 归一成日期数组（过滤非法值），单选 / 多选 / 区间共用 */
export function toDateArray(value: unknown): Date[] {
  const list = Array.isArray(value) ? value : [value]
  const dates: Date[] = []
  for (const item of list) {
    const date = parseDate(item)
    if (date) dates.push(date)
  }
  return dates
}

/** 解析用户手工输入的日期文本：支持 `YYYY-MM-DD`、`YYYY/M/D`、`YYYY.M.D`、`YYYY年M月D日` */
export function parseDateInput(text: string): Date | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  const match = /^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/.exec(trimmed)
  if (!match) return parseDate(trimmed)
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  // 拒绝 JS 自动进位的非法日期（如 2026-02-31 → 3 月 3 日）
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }
  return date
}

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function endOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

export function isAfterDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() > startOfDay(b).getTime()
}

/** a 与 b 相差的整天数（只按本地日历日计算，不受时分秒与夏令时影响） */
export function getDiffDays(a: Date, b: Date): number {
  return Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86400000)
}

/** 地区码 → 每周第一天（0=周日 … 6=周六）：常见地区子集，其余兜底周日；对齐 Vuetify firstDay 表 */
const FIRST_DAY_OF_WEEK: Record<string, number> = {
  CN: 1,
  HK: 0,
  JP: 0,
  KR: 0,
  SG: 0,
  TW: 0,
  TH: 0,
  VN: 1,
  IN: 0,
  ID: 0,
  PH: 0,
  MY: 1,
  US: 0,
  CA: 0,
  MX: 0,
  BR: 0,
  GB: 1,
  IE: 1,
  FR: 1,
  DE: 1,
  IT: 1,
  ES: 1,
  NL: 1,
  BE: 1,
  CH: 1,
  AT: 1,
  PL: 1,
  SE: 1,
  NO: 1,
  DK: 1,
  FI: 1,
  RU: 1,
  UA: 1,
  TR: 1,
  IL: 0,
  AE: 6,
  SA: 0,
  AU: 1,
  NZ: 1,
  ZA: 0
}

export function firstDayOfWeekForLocale(locale: string): number {
  let region = ''
  try {
    // 'zh' / 'en' 这类不带地区的 locale 用 CLDR likely-subtags 推断出地区（zh → CN）
    region = new Intl.Locale(locale).maximize().region ?? ''
  } catch {
    region = ''
  }
  if (!region) region = locale.split(/[-_]/).pop()?.toUpperCase() ?? ''
  return FIRST_DAY_OF_WEEK[region] ?? 0
}

/** `firstDayOfWeek` prop（数字或数字字符串）→ 0–6；未传或非法时按 locale 取默认 */
export function resolveFirstDayOfWeek(
  value: number | string | undefined | null,
  locale: string
): number {
  if (value === undefined || value === null || value === '') return firstDayOfWeekForLocale(locale)
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 6) return firstDayOfWeekForLocale(locale)
  return parsed
}

const SUNDAY_JAN_2_2000 = new Date(2000, 0, 2)

/** 一周的星期名（按 firstDayOfWeek 顺序）；width=narrow 用于表头，long 用于无障碍名称 */
export function getWeekdays(
  locale: string,
  firstDayOfWeek = 0,
  width: 'narrow' | 'long' = 'narrow'
): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: width })
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(SUNDAY_JAN_2_2000)
    date.setDate(SUNDAY_JAN_2_2000.getDate() + firstDayOfWeek + index)
    return formatter.format(date)
  })
}

/** 月历每周的日期（含前导 / 尾随相邻月日期），语义对齐 Vuetify getWeekArray */
export function getWeekArray(date: Date, firstDayOfWeek = 0): Date[][] {
  const weeks: Date[][] = []
  let currentWeek: Date[] = []
  const firstDayOfMonth = startOfMonth(date)
  const lastDayOfMonth = endOfMonth(date)
  const firstDayWeekIndex = (firstDayOfMonth.getDay() - firstDayOfWeek + 7) % 7
  const lastDayWeekIndex = (lastDayOfMonth.getDay() - firstDayOfWeek + 7) % 7

  for (let i = 0; i < firstDayWeekIndex; i++) {
    const adjacent = new Date(firstDayOfMonth)
    adjacent.setDate(adjacent.getDate() - (firstDayWeekIndex - i))
    currentWeek.push(adjacent)
  }
  for (let day = 1; day <= lastDayOfMonth.getDate(); day++) {
    currentWeek.push(new Date(date.getFullYear(), date.getMonth(), day))
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  }
  for (let i = 1; i < 7 - lastDayWeekIndex; i++) {
    const adjacent = new Date(lastDayOfMonth)
    adjacent.setDate(adjacent.getDate() + i)
    currentWeek.push(adjacent)
  }
  if (currentWeek.length > 0) weeks.push(currentWeek)
  return weeks
}

/** 月历周网格；`static` 时补齐到 6 周（42 天），`dynamic` 按需 4–6 周 */
export function getMonthWeeks(
  month: Date,
  firstDayOfWeek = 0,
  weeksInMonth: 'static' | 'dynamic' = 'static'
): Date[][] {
  const weeks = getWeekArray(month, firstDayOfWeek)
  if (weeksInMonth !== 'static') return weeks
  const days = weeks.flat()
  if (days.length >= 42) return weeks
  const last = days[days.length - 1]!
  for (let i = 1; days.length < 42; i++) days.push(addDays(last, i))
  const result: Date[][] = []
  for (let i = 0; i < days.length; i += 7) result.push(days.slice(i, i + 7))
  return result
}

/** 周序号（移植 Vuetify getWeek） */
export function getWeekNumber(date: Date): number {
  let year = date.getFullYear()
  let firstDayOfYear = new Date(year, 0, 1)
  if (date < firstDayOfYear) {
    year -= 1
    firstDayOfYear = new Date(year, 0, 1)
  } else {
    const nextFirstDayOfYear = new Date(year + 1, 0, 1)
    if (date >= nextFirstDayOfYear) {
      year += 1
      firstDayOfYear = nextFirstDayOfYear
    }
  }
  const diffDays = Math.ceil(Math.abs(date.getTime() - firstDayOfYear.getTime()) / 86400000)
  return Math.floor(diffDays / 7) + 1
}

const FORMAT_OPTIONS: Record<Exclude<DateFormatName, 'dayOfMonth'>, Intl.DateTimeFormatOptions> = {
  keyboardDate: { year: 'numeric', month: '2-digit', day: '2-digit' },
  normalDateWithWeekday: { weekday: 'short', day: 'numeric', month: 'short' },
  fullDateWithWeekday: { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' },
  monthAndYear: { month: 'long', year: 'numeric' },
  month: { month: 'long' },
  monthShort: { month: 'short' },
  year: { year: 'numeric' },
  weekday: { weekday: 'long' }
}

/** 按 Vuetify 的格式名格式化日期（Intl.DateTimeFormat） */
export function formatDate(date: Date, format: DateFormatName, locale = 'zh-CN'): string {
  if (format === 'dayOfMonth') return new Intl.NumberFormat(locale).format(date.getDate())
  return new Intl.DateTimeFormat(locale, FORMAT_OPTIONS[format]).format(date)
}
