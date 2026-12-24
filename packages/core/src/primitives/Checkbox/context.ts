import { inject, type ComputedRef, type InjectionKey, type Ref } from 'vue'

/** true = 选中；false = 未选；'indeterminate' = 半选（mixed） */
export type CheckboxState = boolean | 'indeterminate'

export interface CheckboxContext {
  checked: ComputedRef<CheckboxState>
  disabled: Readonly<Ref<boolean>>
}

export const CheckboxKey: InjectionKey<CheckboxContext> = Symbol('vt-checkbox')

export function useCheckboxContext(): CheckboxContext {
  const context = inject(CheckboxKey)
  if (!context) {
    throw new Error('[vuetique] Checkbox 子组件必须在 <CheckboxRoot> 内部使用')
  }
  return context
}
