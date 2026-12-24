import { inject, type ComputedRef, type InjectionKey } from 'vue'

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
}

export const defaultLocale: VuetiqueLocale = {
  selectPlaceholder: '请选择',
  noDataText: '无匹配项',
  slideGroupPrev: '上一组',
  slideGroupNext: '下一组',
  ratingAriaLabel: '评分',
  ratingItemAriaLabel: '评分 {0} / {1}'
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

/** 读取当前 ConfigProvider 配置（没有 Provider 时返回默认配置）。返回的 ref 是响应式的。 */
export function useConfig(): ComputedRef<VuetiqueConfig> {
  return inject(CONFIG_KEY, {
    value: defaultConfig
  } as unknown as ComputedRef<VuetiqueConfig>) as ComputedRef<VuetiqueConfig>
}
