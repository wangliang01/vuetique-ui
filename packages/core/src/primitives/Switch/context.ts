import { inject, type ComputedRef, type InjectionKey, type Ref } from 'vue'

/**
 * Switch 的跨层级上下文：根组件把状态 provide 出来，
 * 任意深度的子组件（SwitchThumb 等）自己 inject，不需要手抄状态转发。
 */
export interface SwitchContext {
  /** 当前是否开启（受控 / 非受控统一后的值） */
  checked: ComputedRef<boolean>
  disabled: Ref<boolean>
}

export const SwitchKey: InjectionKey<SwitchContext> = Symbol('vt-switch')

export function useSwitchContext(): SwitchContext {
  const context = inject(SwitchKey)
  if (!context) {
    throw new Error('[vuetique] Switch 子组件必须在 <SwitchRoot> 内部使用')
  }
  return context
}
