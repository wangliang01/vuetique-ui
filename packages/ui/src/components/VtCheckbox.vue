<script setup lang="ts">
/**
 * VtCheckbox —— Vuetify 语义复选框：任意 modelValue 与 trueValue / falseValue 对应，
 * indeterminate 是独立状态；rules 与 VtForm / VtFormField 协作。
 */
import {
  computed,
  getCurrentInstance,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useSlots,
  watch,
  type CSSProperties
} from 'vue'
import {
  CheckboxIndicator,
  CheckboxRoot,
  useControllableState,
  useFormField,
  useVtId
} from '@vuetique/core'
import { useForm, type FormRegistration, type FormRule } from './formContext'

defineOptions({ name: 'VtCheckbox', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: any
    label?: string
    color?: string
    density?: 'default' | 'comfortable' | 'compact'
    indeterminate?: boolean
    trueValue?: any
    falseValue?: any
    value?: any
    disabled?: boolean
    error?: boolean
    required?: boolean
    name?: string
    id?: string
    rules?: FormRule[]
    validateOn?: string
    maxErrors?: number | string
  }>(),
  {
    modelValue: undefined,
    label: undefined,
    color: undefined,
    density: 'comfortable',
    indeterminate: undefined,
    trueValue: undefined,
    falseValue: undefined,
    value: undefined,
    // 显式 undefined：未传时继承 FormField，显式 false 可关闭继承。
    disabled: undefined,
    error: undefined,
    required: undefined,
    name: undefined,
    id: undefined,
    rules: () => [],
    validateOn: undefined,
    maxErrors: 1
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: any]
  'update:indeterminate': [value: boolean]
  'update:focused': [value: boolean]
}>()

const attrs = useAttrs()
const slots = useSlots()
const hasIndeterminateListener = Boolean(
  getCurrentInstance()?.vnode.props?.['onUpdate:indeterminate']
)
const field = useFormField()
const form = useForm()
const fallbackId = useVtId('vt-checkbox')
const fieldId = computed(() => props.id ?? field?.id.value ?? fallbackId)
const trueValue = computed(() =>
  props.trueValue !== undefined ? props.trueValue : props.value !== undefined ? props.value : true
)
const falseValue = computed(() => (props.falseValue !== undefined ? props.falseValue : false))

const [value, setValue] = useControllableState<any>({
  prop: () => props.modelValue,
  defaultProp: falseValue.value,
  onChange: (next) => emit('update:modelValue', next)
})
const [indeterminate, setIndeterminate] = useControllableState<boolean>({
  prop: () => (hasIndeterminateListener ? props.indeterminate : undefined),
  defaultProp: props.indeterminate ?? false,
  onChange: (next) => emit('update:indeterminate', next)
})

const isChecked = computed(() => Object.is(value.value, trueValue.value))
const rootValue = computed(() => (indeterminate.value ? 'indeterminate' : isChecked.value))
const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)
const isFocused = ref(false)
const isPristine = ref(true)
const isValidating = ref(false)
const internalErrorMessages = ref<string[]>([])
const flags = computed(() => {
  let raw = props.validateOn ?? form?.validateOn.value ?? 'input'
  raw = raw || 'input'
  const value = raw === 'lazy' ? 'input lazy' : raw
  const set = new Set(value.split(' '))
  return {
    blur: set.has('blur') || set.has('input'),
    input: set.has('input'),
    lazy: set.has('lazy')
  }
})
const isValid = computed<boolean | null>(() => {
  if (props.error) return false
  if (!props.rules.length) return true
  if (isPristine.value) {
    return internalErrorMessages.value.length > 0 || flags.value.lazy ? null : true
  }
  return internalErrorMessages.value.length === 0
})
const isInvalid = computed(() => {
  if (isValid.value === false) return true
  if (props.error === false) return false
  return props.error ?? field?.invalid.value ?? false
})
const visibleError = computed(() => !isPristine.value && internalErrorMessages.value[0])

const semanticColors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
const semanticColor = computed(() =>
  props.color && semanticColors.includes(props.color) ? props.color : undefined
)
const rootStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color?.trim()
  if (!color || semanticColor.value) return undefined
  return {
    '--vt-checkbox-accent': color,
    '--vt-checkbox-accent-hover': color
  } as CSSProperties
})
const rootAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const labelSlotProps = computed(() => ({
  label: props.label,
  props: { for: fieldId.value }
}))

async function validate(silent = false): Promise<string[]> {
  const results: string[] = []
  isValidating.value = true
  try {
    const maxErrors = Number(props.maxErrors)
    const maxCount = Number.isFinite(maxErrors) ? Math.max(0, maxErrors) : 1
    for (const rule of props.rules) {
      if (results.length >= maxCount) break
      const handler = typeof rule === 'function' ? rule : () => rule
      const result = await handler(value.value)
      if (result === true) continue
      if (result !== false && typeof result !== 'string') {
        console.warn('[VtCheckbox] rules 必须返回 true / false / 字符串，已忽略：', result)
        continue
      }
      results.push(result || '')
    }
    internalErrorMessages.value = results
    if (field?.ruleErrors && !silent) field.ruleErrors.value = results
    return results
  } finally {
    isValidating.value = false
    isPristine.value = silent
  }
}

async function resetValidation(): Promise<void> {
  isPristine.value = true
  if (field?.ruleErrors) field.ruleErrors.value = []
  if (!flags.value.lazy) await validate(true)
  else internalErrorMessages.value = []
}

async function reset(): Promise<void> {
  setValue(falseValue.value)
  setIndeterminate(false)
  await resetValidation()
}

const registration: FormRegistration = {
  id: fieldId.value,
  validate,
  reset,
  resetValidation
}
onBeforeMount(() => form?.register(registration))
onBeforeUnmount(() => form?.unregister(registration.id))
onMounted(() => {
  if (!flags.value.lazy) void validate(true)
})
watch(value, (next) => {
  if (flags.value.input && next != null) void validate()
})

function onRootUpdate(next: boolean) {
  setValue(next ? trueValue.value : falseValue.value)
  if (indeterminate.value) setIndeterminate(false)
}

function onFocus() {
  if (isDisabled.value || isFocused.value) return
  isFocused.value = true
  emit('update:focused', true)
}

function onBlur() {
  if (isFocused.value) {
    isFocused.value = false
    emit('update:focused', false)
  }
  if (flags.value.blur) void validate()
}

defineExpose({ reset, resetValidation, validate, isValid })
</script>

<template>
  <div
    class="vt-checkbox"
    :class="attrs.class"
    :style="[attrs.style, rootStyle]"
    :data-density="density"
    :data-color="semanticColor"
    :data-disabled="isDisabled ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    :data-indeterminate="indeterminate ? '' : undefined"
  >
    <CheckboxRoot
      v-bind="rootAttrs"
      class="vt-checkbox__root"
      :model-value="rootValue"
      :disabled="isDisabled"
      :invalid="isInvalid"
      :required="isRequired"
      :name="name"
      :value="String(trueValue)"
      :id="fieldId"
      @update:model-value="onRootUpdate"
      @focus="onFocus"
      @blur="onBlur"
    >
      <CheckboxIndicator v-slot="{ state }" force-mount class="vt-checkbox__indicator">
        <svg
          v-if="state === 'indeterminate'"
          viewBox="0 0 16 16"
          width="12"
          height="12"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
        >
          <path d="M3.5 8h9" />
        </svg>
        <svg
          v-else-if="state === 'checked'"
          viewBox="0 0 16 16"
          width="12"
          height="12"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 8.5l3.2 3.2L13 5" />
        </svg>
      </CheckboxIndicator>
    </CheckboxRoot>
    <label v-if="label || slots.label" :for="fieldId" class="vt-checkbox__label">
      <slot name="label" v-bind="labelSlotProps">{{ label }}</slot>
    </label>
    <span v-if="visibleError && !field" class="vt-checkbox__message" role="alert">
      {{ visibleError }}
    </span>
  </div>
</template>
