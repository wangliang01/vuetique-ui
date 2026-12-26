import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'

/** 内置文案：组件内所有面向用户的文字都从这里取，可被 VtConfigProvider 局部覆盖
 *  新增字段必须带默认值（defaultLocale），旧 locale 对象缺字段时由默认值兜底 */
export interface VuetiqueLocale {
  /** Select 未传 placeholder 时的占位文案 */
  selectPlaceholder: string
  /** Autocomplete 无匹配结果时的文案 */
  noDataText: string
  /** SlideGroup 上一组箭头的可访问名称 */
  slideGroupPrev: string
  /** SlideGroup 下一组箭头的可访问名称 */
  slideGroupNext: string
  /** Rating 分组（radiogroup）的默认可访问名称 */
  ratingAriaLabel: string
  /** Rating 每档的可访问名称（{0}=分值，{1}=总档数） */
  ratingItemAriaLabel: string
  /** DatePicker 未选日期时头部显示的默认文案 */
  datePickerHeader: string
  /** DatePicker / DateInput 的默认标题 */
  datePickerTitle: string
  /** DatePicker / DateInput 多选时头部与输入框显示的文案（{0}=已选数量） */
  datePickerItemsSelected: string
  /** DatePicker 上一月按钮的可访问名称 */
  datePickerPrevMonth: string
  /** DatePicker 下一月按钮的可访问名称 */
  datePickerNextMonth: string
  /** DatePicker 模式按钮切到年份视图的可访问名称 */
  datePickerSwitchYear: string
  /** DatePicker 模式按钮切回日历视图的可访问名称 */
  datePickerSwitchMonth: string
  /** DatePicker actions 插槽 / DateInput 的确认按钮默认文案 */
  datePickerOk: string
  /** DateInput 的取消按钮默认文案 */
  datePickerCancel: string
  /** DateInput 未传 placeholder 时的占位文案 */
  dateInputPlaceholder: string
  /** TimePicker 的默认标题 */
  timePickerTitle: string
  /** TimePicker 上午时段按钮文案 */
  timePickerAm: string
  /** TimePicker 下午时段按钮文案 */
  timePickerPm: string
  /** TimePicker 小时段的可访问名称 */
  timePickerHour: string
  /** TimePicker 分钟段的可访问名称 */
  timePickerMinute: string
  /** TimePicker 秒段的可访问名称 */
  timePickerSecond: string
  /** TimePicker 时段切换按钮组的可访问名称 */
  timePickerPeriodLabel: string
}

export const defaultLocale: VuetiqueLocale = {
  selectPlaceholder: '请选择',
  noDataText: '无匹配项',
  slideGroupPrev: '上一组',
  slideGroupNext: '下一组',
  ratingAriaLabel: '评分',
  ratingItemAriaLabel: '评分 {0} / {1}',
  datePickerHeader: '请选择日期',
  datePickerTitle: '选择日期',
  datePickerItemsSelected: '已选 {0} 个',
  datePickerPrevMonth: '上个月',
  datePickerNextMonth: '下个月',
  datePickerSwitchYear: '切换年份视图',
  datePickerSwitchMonth: '切换日历视图',
  datePickerOk: '确定',
  datePickerCancel: '取消',
  dateInputPlaceholder: '请选择日期',
  timePickerTitle: '选择时间',
  timePickerAm: '上午',
  timePickerPm: '下午',
  timePickerHour: '小时',
  timePickerMinute: '分钟',
  timePickerSecond: '秒',
  timePickerPeriodLabel: '上午或下午'
}

export interface VuetiqueConfig {
  locale: VuetiqueLocale
  /** 文本方向，透传为 ConfigProvider 包裹元素的 dir 属性 */
  dir: 'ltr' | 'rtl'
  /** 浮层 z-index 基准值（预留给后续 Dialog / Popover 等浮层组件） */
  zIndex: number
  /** 浮层默认传送容器：CSS 选择器或元素；null = body */
  portalContainer: string | HTMLElement | null
  /** 动态注入 <style> 时使用的 CSP nonce（预留给皮肤运行时） */
  nonce?: string
}

export const defaultConfig: VuetiqueConfig = {
  locale: defaultLocale,
  dir: 'ltr',
  zIndex: 1000,
  portalContainer: null
}

export const CONFIG_KEY: InjectionKey<ComputedRef<VuetiqueConfig>> = Symbol('vuetique-config')

/** 没有 Provider 时的兜底：真正的 computed ref，模板里 `config.locale.xxx` 才能被 unref 自动解包 */
const fallbackConfig: ComputedRef<VuetiqueConfig> = computed(() => defaultConfig)

/** 读取当前 ConfigProvider 配置（没有 Provider 时返回默认配置）。返回的 ref 是响应式的。 */
export function useConfig(): ComputedRef<VuetiqueConfig> {
  return inject(CONFIG_KEY, fallbackConfig)
}
