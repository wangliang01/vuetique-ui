import { inject, provide, type ComputedRef, type InjectionKey } from 'vue'

/** Vuetify 风格规则：返回 true 表示通过，返回字符串表示错误文案 */
export type FormRule = (value: unknown) => boolean | string | Promise<boolean | string>

export interface FormValidationError {
  id: string
  errorMessages: string[]
}

export interface FormValidationResult {
  valid: boolean
  errors: FormValidationError[]
}

export interface FormRegistration {
  id: string
  validate: () => Promise<string[]>
  reset: () => Promise<void>
  resetValidation: () => Promise<void>
}

export interface FormContext {
  /** 表单级 validateOn，控件可用自身 validateOn 覆盖 */
  validateOn: ComputedRef<string>
  register: (field: FormRegistration) => void
  unregister: (id: string) => void
}

const FORM_KEY: InjectionKey<FormContext> = Symbol('vt-form')

export function provideForm(context: FormContext): void {
  provide(FORM_KEY, context)
}

export function useForm(): FormContext | undefined {
  return inject(FORM_KEY, undefined)
}
