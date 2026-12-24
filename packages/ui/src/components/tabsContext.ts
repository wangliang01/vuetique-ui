/**
 * Tabs / Window 共用的注入上下文与小工具。
 *
 * VtTabs ↔ VtTab、VtWindow ↔ VtWindowItem 通过各自的 InjectionKey 共享分组状态
 * （复用 @vuetique/core 的 useGroup），并额外提供：
 *   - TabsContext：方向 / 密度 / 对齐 / grow / 颜色 / 面板 id 注册表（VtTab 的 aria-controls）
 *   - WindowContext：方向 / 解析后的皮肤过渡类名 / 窗口级 eager
 */
import { inject, type ComputedRef, type InjectionKey } from 'vue'
import type { GroupContext } from '@vuetique/core'

export type TabsDirection = 'horizontal' | 'vertical'
export type TabsDensity = 'default' | 'comfortable' | 'compact'
export type TabsAlign = 'start' | 'title' | 'center' | 'end'
export type TabsShowArrows = boolean | 'always' | 'desktop' | 'mobile' | 'never'

export type WindowDirection = 'horizontal' | 'vertical'

/** 与 VtAlert 等组件一致的语义色集合（对应 --vt-color-* 令牌） */
export const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error'
] as const

export type SemanticColor = (typeof SEMANTIC_COLORS)[number]

export function isSemanticColor(value: string | undefined): value is SemanticColor {
  return value != null && (SEMANTIC_COLORS as readonly string[]).includes(value)
}

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
export function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

/**
 * 把 Vuetify 过渡名映射到皮肤已有的 vt-* 过渡类：
 * `v-window-x-transition` → `vt-window-x-transition`。
 * 已带 `vt-` 前缀或用户自定义名保持原样。
 */
export function toSkinTransition(name: string): string {
  return name.startsWith('v-') ? `vt-${name.slice(2)}` : name
}

/** 与分组的值匹配语义对齐（区分 1 与 '1'），用于 Tabs ↔ Window 面板关联 */
export function valueKey(value: unknown): string {
  if (typeof value === 'number') return `n:${value}`
  if (typeof value === 'string') return `s:${value}`
  try {
    return `j:${JSON.stringify(value)}`
  } catch {
    return `o:${String(value)}`
  }
}

export interface TabsContext extends GroupContext {
  direction: ComputedRef<TabsDirection>
  density: ComputedRef<TabsDensity>
  alignTabs: ComputedRef<TabsAlign>
  grow: ComputedRef<boolean>
  color: ComputedRef<string | undefined>
  sliderColor: ComputedRef<string | undefined>
  /** 值 key → 面板元素 id（由 VtWindowItem 注册，VtTab 用于 aria-controls） */
  panels: ReadonlyMap<string, string>
  registerPanel: (key: string, id: string) => void
  unregisterPanel: (key: string, id: string) => void
}

export const TabsKey: InjectionKey<TabsContext> = Symbol('vt-tabs')

export interface WindowContext extends GroupContext {
  direction: ComputedRef<WindowDirection>
  /** 已解析的皮肤过渡类名；false 表示关闭过渡 */
  transitionName: ComputedRef<string | false>
  /** 窗口级 eager，子项未显式指定时继承 */
  eager: ComputedRef<boolean>
}

export const WindowKey: InjectionKey<WindowContext> = Symbol('vt-window')

export function useWindowContext(): WindowContext {
  const context = inject(WindowKey, null)
  if (!context) {
    throw new Error('[vuetique] VtWindowItem 必须在 VtWindow 内部使用')
  }
  return context
}

export function useTabsContext(): TabsContext {
  const context = inject(TabsKey, null)
  if (!context) {
    throw new Error('[vuetique] VtTab 必须在 VtTabs 内部使用')
  }
  return context
}
