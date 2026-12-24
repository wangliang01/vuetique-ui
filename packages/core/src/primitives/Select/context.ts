import { inject, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import type { Collection } from '../../internal/Collection'

export interface SelectContext {
  /** 当前选中的 value（受控 / 非受控统一后的值） */
  value: ComputedRef<string | string[]>
  /** 是否为多选 */
  multiple: Ref<boolean>
  /** 触发器 DOM id */
  triggerId: ComputedRef<string>
  /** 下拉是否展开 */
  isOpen: ComputedRef<boolean>
  disabled: Ref<boolean>
  required: Ref<boolean>
  /** 当前高亮项（视觉焦点，键盘在选项间移动时变化；不等于选中） */
  highlightedId: Ref<string | null>
  /** 已注册选项的有序集合 */
  collection: Collection
  contentId: string
  /** 触发元素（浮层定位的参照 + 点外关闭的豁免区） */
  triggerEl: Ref<HTMLElement | null>
  setTriggerEl: (el: HTMLElement | null) => void
  openMenu: () => void
  closeMenu: () => void
  toggleMenu: () => void
  selectValue: (value: string) => void
  selectHighlighted: () => void
  navigate: (direction: 'next' | 'prev' | 'first' | 'last') => void
  setHighlighted: (id: string | null) => void
  /** trigger 上的全部键盘交互（APG Select-Only Combobox） */
  handleTriggerKeydown: (event: KeyboardEvent) => void
  focusTrigger: () => void
}

export const SelectKey: InjectionKey<SelectContext> = Symbol('vt-select')

export function useSelectContext(): SelectContext {
  const context = inject(SelectKey)
  if (!context) {
    throw new Error('[vuetique] Select 子组件必须在 <SelectRoot> 内部使用')
  }
  return context
}
