import { inject, type ComputedRef, type InjectionKey, type Ref } from 'vue'

export interface MenuFocusOptions {
  /** 打开后焦点落到哪：first 第一个可聚焦子元素 / last 最后一个 / none 不移动 */
  focus?: 'first' | 'last' | 'none'
}

export interface MenuCloseOptions {
  /** 关闭后把焦点还给触发器（Esc / Tab 边界时使用） */
  restoreFocus?: boolean
}

export interface MenuContext {
  /** 菜单是否展开 */
  isOpen: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  /** 点击内容后是否关闭（VMenu 默认 true） */
  closeOnContentClick: ComputedRef<boolean>
  /** 触发器元素（浮层定位的参照 + 点外关闭的豁免区 + 焦点归还目标） */
  triggerEl: Ref<HTMLElement | null>
  setTriggerEl: (el: HTMLElement | null) => void
  /** 浮层内容元素 */
  contentEl: Ref<HTMLElement | null>
  setContentEl: (el: HTMLElement | null) => void
  contentId: string
  openMenu: (options?: MenuFocusOptions) => void
  closeMenu: (options?: MenuCloseOptions) => void
  toggleMenu: () => void
  /** 供触发器插槽直接绑定的属性与事件（含 ref 回调，值可能是组件实例） */
  activatorProps: ComputedRef<Record<string, unknown>>
  /** 触发器事件（Vuetify activator 语义：点击 / 键盘 / 悬停 / 聚焦） */
  handleTriggerClick: (event?: MouseEvent) => void
  handleTriggerKeydown: (event: KeyboardEvent) => void
  handleTriggerEnter: (event?: MouseEvent) => void
  handleTriggerLeave: (event?: MouseEvent) => void
  handleTriggerFocus: (event?: FocusEvent) => void
  handleTriggerBlur: (event?: FocusEvent) => void
  /** 内容事件 */
  handleContentClick: () => void
  handleContentKeydown: (event: KeyboardEvent) => void
  handleContentEnter: () => void
  handleContentLeave: () => void
  /** 把焦点还给触发器（Esc 关闭时使用） */
  focusTrigger: () => void
}

export const MenuKey: InjectionKey<MenuContext> = Symbol('vt-menu')

export function useMenuContext(): MenuContext {
  const context = inject(MenuKey)
  if (!context) {
    throw new Error('[vuetique] Menu 子组件必须在 <MenuRoot> 内部使用')
  }
  return context
}
