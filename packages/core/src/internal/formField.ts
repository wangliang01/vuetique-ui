import { inject, provide, type ComputedRef, type InjectionKey, type Ref } from 'vue'

/**
 * FormField 上下文（对标 Radix Form / Ark Field 的 FieldContext）。
 *
 * 表单字段外壳（默认皮肤的 VtFormField）provide 一份字段信息，
 * 字段控件（InputRoot / CheckboxRoot / RadioGroupRoot）inject 后自动拿到：
 *   - id：控件的 id，label 的 for 指向它
 *   - labelId：label 元素的 id，radiogroup 这类容器控件用它做 aria-labelledby
 *   - describedBy：description + error 的 id 列表（空格分隔）
 *   - invalid / required / disabled
 * 控件自己显式传入的同名 prop / attr 优先于上下文。
 */
export interface FormFieldContext {
  id: ComputedRef<string>
  labelId: ComputedRef<string | undefined>
  describedBy: ComputedRef<string | undefined>
  invalid: ComputedRef<boolean>
  required: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  /**
   * 控件写入：rules 产生的错误消息（供外壳 VtFormField 展示）。
   * 可选：自定义 FormFieldContext 提供方可不提供，控件需判空。
   */
  ruleErrors?: Ref<string[]>
  /** 控件写入：当前值的字符数（供 counter 展示）；null 表示未知/无控件上报 */
  charCount?: Ref<number | null>
}

export const FORM_FIELD_KEY: InjectionKey<FormFieldContext> = Symbol('vt-form-field')

export function provideFormField(context: FormFieldContext): void {
  provide(FORM_FIELD_KEY, context)
}

/** 当前是否在某个 FormField 内；不在时返回 undefined（不报警告） */
export function useFormField(): FormFieldContext | undefined {
  return inject(FORM_FIELD_KEY, undefined as unknown as FormFieldContext) as
    FormFieldContext | undefined
}
