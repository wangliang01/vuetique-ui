import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
  type ComputedRef,
  type Ref
} from 'vue'
import { useForm, type FormRegistration, type FormRule } from '../components/formContext'

/**
 * VtInput / VtField 共用的校验状态（移植 Vuetify 3.6 useValidation 的字段子集）：
 * rules / errorMessages / maxErrors / validateOn，注册到 VtForm，聚焦 / 值变化 / 失焦触发。
 *
 * 与 VtTextField 内联的校验逻辑保持同一套语义；后续 VtTextField 换用本 composable 属于单独重构。
 */

export interface InputValidationProps {
  disabled?: boolean | null
  readonly?: boolean | null
  error?: boolean
  errorMessages?: string | string[]
  maxErrors?: number | string
  name?: string
  label?: string
  rules?: FormRule[]
  modelValue?: unknown
  validationValue?: unknown
  validateOn?: string
  focused?: boolean
}

export interface InputValidationState {
  errorMessages: ComputedRef<string[]>
  isDirty: ComputedRef<boolean>
  isDisabled: ComputedRef<boolean>
  isReadonly: ComputedRef<boolean>
  isPristine: Ref<boolean>
  isValid: ComputedRef<boolean | null>
  isValidating: Ref<boolean>
  reset: () => Promise<void>
  resetValidation: () => Promise<void>
  validate: (silent?: boolean) => Promise<string[]>
}

function wrapInArray<T>(target: T | T[] | undefined | null): T[] {
  if (target == null) return []
  return Array.isArray(target) ? target : [target]
}

function hasValues(value: unknown): boolean {
  return wrapInArray(value === '' ? null : value).length > 0
}

export function useInputValidation(
  props: InputValidationProps,
  id: ComputedRef<string>,
  setModelValue?: (value: null) => void
): InputValidationState {
  const form = useForm()
  const internalErrorMessages = ref<string[]>([])
  const isPristine = shallowRef(true)
  const isValidating = shallowRef(false)

  const validationModel = computed(() =>
    props.validationValue === undefined ? props.modelValue : props.validationValue
  )
  const isDirty = computed(() => hasValues(props.modelValue) || hasValues(validationModel.value))
  // Vuetify 的 VForm 有 isDisabled / isReadonly，vuetique 的 VtForm 目前没有；
  // 通过类型断言 + 可选链兼容两种 VForm 实现。
  const formState = form as
    (typeof form & { isDisabled?: Ref<boolean>; isReadonly?: Ref<boolean> }) | undefined
  const isDisabled = computed(() => Boolean(props.disabled ?? formState?.isDisabled?.value))
  const isReadonly = computed(() => Boolean(props.readonly ?? formState?.isReadonly?.value))

  const rules = computed(() => props.rules ?? [])
  const maxErrors = computed(() => Math.max(0, Number(props.maxErrors ?? 1)))

  const errorMessages = computed<string[]>(() => {
    const explicit = wrapInArray(props.errorMessages)
    return explicit.length
      ? explicit.concat(internalErrorMessages.value).slice(0, maxErrors.value)
      : internalErrorMessages.value
  })

  const validateOn = computed(() => {
    let value = (props.validateOn ?? form?.validateOn.value) || 'input'
    if (value === 'lazy') value = 'input lazy'
    const set = new Set(value.split(' '))
    return {
      blur: set.has('blur') || set.has('input'),
      input: set.has('input'),
      submit: set.has('submit'),
      lazy: set.has('lazy')
    }
  })

  const isValid = computed<boolean | null>(() => {
    if (props.error || wrapInArray(props.errorMessages).length) return false
    if (!rules.value.length) return true
    if (isPristine.value) {
      return internalErrorMessages.value.length || validateOn.value.lazy ? null : true
    }
    return internalErrorMessages.value.length === 0
  })

  async function validate(silent = false): Promise<string[]> {
    const results: string[] = []
    isValidating.value = true
    try {
      for (const rule of rules.value) {
        if (results.length >= maxErrors.value) break
        const handler = typeof rule === 'function' ? rule : () => rule
        const result = await handler(validationModel.value)
        if (result === true) continue
        if (result !== false && typeof result !== 'string') {
          console.warn('[VtInput/VtField] rules 必须返回 true / false / 字符串，已忽略：', result)
          continue
        }
        results.push(result || '')
      }
      internalErrorMessages.value = results
      return results
    } finally {
      isValidating.value = false
      isPristine.value = silent
    }
  }

  async function resetValidation(): Promise<void> {
    isPristine.value = true
    if (!validateOn.value.lazy) {
      await validate(true)
    } else {
      internalErrorMessages.value = []
    }
  }

  async function reset(): Promise<void> {
    setModelValue?.(null)
    await nextTick()
    await resetValidation()
  }

  // 与 Vuetify useValidation 对齐：注册 id 优先用 props.name，其次才是字段 id
  const registration: FormRegistration = {
    id: props.name ?? id.value,
    validate,
    reset,
    resetValidation
  }
  onBeforeMount(() => form?.register(registration))
  onBeforeUnmount(() => form?.unregister(registration.id))
  onMounted(() => {
    if (!validateOn.value.lazy) void validate(true)
  })

  // input：值变化即校验；blur：失焦校验（与 Vuetify useToggleScope 的等价写法）
  watch(validationModel, (next) => {
    if (next != null) {
      if (validateOn.value.input) void validate()
    } else if (props.focused && validateOn.value.input) {
      const unwatch = watch(
        () => props.focused,
        (focused) => {
          if (!focused) void validate()
          unwatch()
        }
      )
    }
  })
  watch(
    () => props.focused,
    (focused) => {
      if (!focused && validateOn.value.blur) void validate()
    }
  )

  return {
    errorMessages,
    isDirty,
    isDisabled,
    isReadonly,
    isPristine,
    isValid,
    isValidating,
    reset,
    resetValidation,
    validate
  }
}
