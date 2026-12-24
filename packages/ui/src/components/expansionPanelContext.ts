/**
 * ExpansionPanels 家族内部上下文（皮肤层本地模块，不对外导出）。
 *
 * VtExpansionPanels 持有选中集合（受控 = modelValue，非受控 = 内部状态），
 * VtExpansionPanel 向组注册自己并把组状态、图标与标题/内容 id 提供给
 * VtExpansionPanelTitle / VtExpansionPanelText。
 */
import { inject, type ComputedRef, type InjectionKey } from 'vue'

export type ExpansionPanelsVariant = 'default' | 'accordion' | 'popout' | 'inset' | 'flat'
export type ExpansionPanelsMandatory = boolean | 'force'

/** 子面板向组登记的只读信息；value 未传时由组用登记顺序索引兜底 */
export interface ExpansionPanelRegistration {
  id: string
  value: () => unknown
  disabled: ComputedRef<boolean>
}

export interface ExpansionPanelsContext {
  variant: ComputedRef<ExpansionPanelsVariant>
  multiple: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  readonly: ComputedRef<boolean>
  focusable: ComputedRef<boolean>
  elevation: ComputedRef<number | string | undefined>
  rootEl: { value: HTMLElement | null }
  registerPanel: (item: ExpansionPanelRegistration, initialOpen: boolean) => void
  unregisterPanel: (id: string) => void
  isPanelSelected: (id: string) => boolean
  togglePanel: (id: string) => void
  focusSibling: (id: string, direction: 'next' | 'prev' | 'first' | 'last') => void
}

export interface ExpansionPanelContext {
  id: string
  isSelected: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  readonly: ComputedRef<boolean>
  eager: ComputedRef<boolean>
  expandIcon: ComputedRef<string>
  collapseIcon: ComputedRef<string>
  hasText: ComputedRef<boolean>
  titleId: string
  textId: string
  toggle: () => void
}

export const expansionPanelsKey: InjectionKey<ExpansionPanelsContext> =
  Symbol('vt-expansion-panels')
export const expansionPanelKey: InjectionKey<ExpansionPanelContext> = Symbol('vt-expansion-panel')

export function useExpansionPanelContext(): ExpansionPanelContext {
  const context = inject(expansionPanelKey)
  if (!context) {
    throw new Error(
      '[Vuetique] VtExpansionPanelTitle / VtExpansionPanelText 必须放在 VtExpansionPanel 内使用'
    )
  }
  return context
}
