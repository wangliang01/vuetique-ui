<script setup lang="ts">
/**
 * VtFileInput —— 默认皮肤文件选择框（对齐 Vuetify VFileInput 的常用子集）。
 *
 * 内部值统一为 File[]；对外单选时写入 File | null，多选时写入 File[]。
 * rules 接收内部文件数组，并可注册到 VtForm / VtFormField。
 */
import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useSlots,
  watch
} from 'vue'
import { useControllableState, useFormField, useVtId } from '@vuetique/core'
import VtChip from './VtChip.vue'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import { useForm, type FormRegistration, type FormRule } from './formContext'
import type { TextFieldDensity, TextFieldVariant } from './types'

defineOptions({ name: 'VtFileInput', inheritAttrs: false })

type FileInputValue = File | File[] | null
type ClickHandler = (event: Event) => void

const props = withDefaults(
  defineProps<{
    /** 受控值；单选为 File | null，多选为 File[] */
    modelValue?: FileInputValue
    /** 非受控初始值 */
    defaultValue?: FileInputValue
    label?: string
    placeholder?: string
    variant?: TextFieldVariant
    density?: TextFieldDensity
    /** 交给原生 input[type=file] 的 accept 属性 */
    accept?: string
    multiple?: boolean
    chips?: boolean
    /** Vuetify VFileInput 默认可清空 */
    clearable?: boolean
    /** 默认 $file（tabler-paperclip） */
    prependIcon?: string
    rules?: FormRule[]
    validateOn?: string
    maxErrors?: number | string
    hint?: string
    persistentHint?: boolean
    messages?: string | string[]
    errorMessages?: string | string[]
    error?: boolean
    hideDetails?: boolean | 'auto'
    readonly?: boolean
    disabled?: boolean
    required?: boolean
    id?: string
    'onClick:prepend'?: ClickHandler
    'onClick:clear'?: ClickHandler
  }>(),
  {
    modelValue: undefined,
    defaultValue: null,
    label: undefined,
    placeholder: undefined,
    variant: 'outlined',
    density: 'comfortable',
    color: 'primary',
    hideDetails: 'auto',
    accept: undefined,
    multiple: false,
    chips: false,
    clearable: true,
    prependIcon: '$file',
    rules: () => [],
    validateOn: undefined,
    maxErrors: 1,
    hint: undefined,
    persistentHint: false,
    messages: () => [],
    errorMessages: () => [],
    error: undefined,
    readonly: false,
    disabled: undefined,
    required: undefined,
    id: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: FileInputValue]
  'update:focused': [focused: boolean]
  'click:control': [event: MouseEvent]
  'mousedown:control': [event: MouseEvent]
}>()

const attrs = useAttrs()
const slots = useSlots()
const field = useFormField()
const form = useForm()
const fallbackId = useVtId('vt-file-input')
const inputRef = ref<HTMLInputElement | null>(null)

function wrapFiles(value: FileInputValue | undefined): File[] {
  if (value == null) return []
  return Array.isArray(value) ? value : [value]
}

const controlledFiles = computed(() =>
  props.modelValue === undefined ? undefined : wrapFiles(props.modelValue)
)
const [files, setFiles] = useControllableState<File[]>({
  prop: () => controlledFiles.value,
  defaultProp: wrapFiles(props.defaultValue),
  onChange: (next) =>
    emit(
      'update:modelValue',
      props.multiple || Array.isArray(props.modelValue) ? next : (next[0] ?? null)
    )
})
const fileNames = computed(() => files.value.map((file) => file.name))
const isDirty = computed(() => files.value.length > 0)
const fieldId = computed(() => props.id ?? field?.id.value ?? fallbackId)
const labelId = computed(() => `${fieldId.value}-label`)
const messagesId = computed(() => `${fieldId.value}-messages`)
const showLabel = computed(
  () => (Boolean(props.label) || Boolean(slots.label)) && !field?.labelId.value
)
const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)
const isReadonly = computed(() => props.readonly)
const isFocused = ref(false)
const isActive = computed(() => isFocused.value || isDirty.value)

const flags = computed(() => {
  let value = props.validateOn ?? form?.validateOn.value ?? 'input'
  value = value || 'input'
  if (value === 'lazy') value = 'input lazy'
  const set = new Set(value.split(' '))
  return {
    blur: set.has('blur') || set.has('input'),
    input: set.has('input'),
    lazy: set.has('lazy')
  }
})

const internalErrorMessages = ref<string[]>([])
const isPristine = ref(true)
const isValidating = ref(false)

function maxErrorsCount(): number {
  const count = Number(props.maxErrors)
  return Number.isFinite(count) ? Math.max(0, count) : 1
}

function wrapInArray<T>(value: T | T[] | undefined | null): T[] {
  if (value == null) return []
  return Array.isArray(value) ? value : [value]
}

const errorMessagesProp = computed(() => wrapInArray(props.errorMessages))
const hasErrorMessagesProp = computed(() => {
  const value = props.errorMessages
  return typeof value === 'string' ? value.length > 0 : Array.isArray(value) && value.length > 0
})
const errorMessages = computed(() => {
  if (hasErrorMessagesProp.value) {
    return errorMessagesProp.value.concat(internalErrorMessages.value).slice(0, maxErrorsCount())
  }
  return internalErrorMessages.value
})
const isValid = computed<boolean | null>(() => {
  if (props.error || hasErrorMessagesProp.value) return false
  if (!props.rules.length) return true
  if (isPristine.value) {
    return internalErrorMessages.value.length > 0 || flags.value.lazy ? null : true
  }
  return internalErrorMessages.value.length === 0
})
const isInvalid = computed(() => {
  if (isValid.value === false) return true
  if (props.error === false) return false
  return field?.invalid.value ?? false
})

const hasOwnDetailsRequest = computed(
  () =>
    Boolean(props.hint) ||
    wrapInArray(props.messages).length > 0 ||
    hasErrorMessagesProp.value ||
    Boolean(slots.details)
)
const delegateToField = computed(() => Boolean(field) && !hasOwnDetailsRequest.value)
const computedMessages = computed<string | string[]>(() => {
  if (hasErrorMessagesProp.value || (!isPristine.value && errorMessages.value.length > 0)) {
    return errorMessages.value
  }
  if (props.hint && (props.persistentHint || isFocused.value)) return props.hint
  return props.messages
})
const hasMessages = computed(() => computedMessages.value.length > 0)
const displayMessages = computed(() =>
  hasMessages.value ? wrapInArray(computedMessages.value) : []
)
const showOwnDetails = computed(() => {
  if (field && !hasOwnDetailsRequest.value) return false
  if (!props.hideDetails) return true
  if (props.hideDetails === 'auto') return Boolean(hasMessages.value || slots.details)
  return false
})

const describedBy = computed(() => {
  const ids: string[] = []
  if (showOwnDetails.value) ids.push(messagesId.value)
  if (field?.describedBy.value) ids.push(field.describedBy.value)
  const attrDescribedBy = attrs['aria-describedby']
  if (typeof attrDescribedBy === 'string' && attrDescribedBy) ids.push(attrDescribedBy)
  const unique = [...new Set(ids.flatMap((id) => id.split(' ').filter(Boolean)))]
  return unique.length > 0 ? unique.join(' ') : undefined
})

async function validate(silent = false): Promise<string[]> {
  const results: string[] = []
  isValidating.value = true
  try {
    for (const rule of props.rules) {
      if (results.length >= maxErrorsCount()) break
      const result = await rule(files.value)
      if (result === true) continue
      if (result !== false && typeof result !== 'string') continue
      results.push(result || '')
    }
    internalErrorMessages.value = results
    if (field?.ruleErrors && delegateToField.value && !silent) {
      field.ruleErrors.value = results
    }
    return results
  } finally {
    isValidating.value = false
    isPristine.value = silent
  }
}

async function resetValidation(): Promise<void> {
  isPristine.value = true
  if (field?.ruleErrors && delegateToField.value) field.ruleErrors.value = []
  if (!flags.value.lazy) {
    await validate(true)
  } else {
    internalErrorMessages.value = []
  }
}

async function reset(): Promise<void> {
  setFiles([])
  await nextTick()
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

watch(files, (next) => {
  if (!next.length && inputRef.value) inputRef.value.value = ''
  if (flags.value.input) void validate()
})

watch(
  () => field?.ruleErrors,
  () => {
    if (field?.ruleErrors && delegateToField.value && isPristine.value) {
      field.ruleErrors.value = internalErrorMessages.value
    }
  }
)

function setFocused(next: boolean) {
  if (isFocused.value === next) return
  isFocused.value = next
  emit('update:focused', next)
}

function focus() {
  const input = inputRef.value
  if (input && document.activeElement !== input) input.focus()
  setFocused(true)
}

function blur() {
  inputRef.value?.blur()
  setFocused(false)
  if (flags.value.blur) void validate()
}

function onInputFocus() {
  setFocused(true)
}

function onInputBlur() {
  setFocused(false)
  if (flags.value.blur) void validate()
}

function onInputClick(event: MouseEvent) {
  event.stopPropagation()
  if (isReadonly.value) {
    event.preventDefault()
    setFocused(false)
  }
}

function onControlMousedown(event: MouseEvent) {
  emit('mousedown:control', event)
}

function onControlClick(event: MouseEvent) {
  emit('click:control', event)
  if (event.target === inputRef.value || isDisabled.value || isReadonly.value) return
  focus()
  inputRef.value?.click()
}

function onClickPrepend(event: Event) {
  if (isDisabled.value || isReadonly.value) return
  focus()
  inputRef.value?.click()
  props['onClick:prepend']?.(event)
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement | null
  if (!input) return
  setFiles(input.files ? Array.from(input.files) : [])
}

function onClear(event: MouseEvent) {
  event.preventDefault()
  event.stopPropagation()
  focus()
  nextTick(() => {
    setFiles([])
    props['onClick:clear']?.(event)
  })
}

function resolveIcon(icon: string | undefined): string | undefined {
  if (!icon) return undefined
  if (icon.startsWith('$')) {
    const key = icon.slice(1) as keyof typeof defaultIcons
    return defaultIcons[key] ?? icon
  }
  return icon
}

const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})

const slotProps = computed(() => ({
  id: fieldId.value,
  messagesId: messagesId.value,
  isDirty: isDirty.value,
  isDisabled: isDisabled.value,
  isReadonly: isReadonly.value,
  isPristine: isPristine.value,
  isValid: isValid.value,
  isValidating: isValidating.value,
  reset,
  resetValidation,
  validate
}))

const errorMessagesForDisplay = computed(() => displayMessages.value)

defineExpose({
  focus,
  blur,
  reset,
  resetValidation,
  validate,
  isValid,
  files,
  errorMessages: errorMessagesForDisplay,
  inputRef: computed(() => inputRef.value)
})
</script>

<template>
  <div
    class="vt-text-field vt-file-input"
    :class="attrs.class"
    :style="attrs.style"
    data-vt-part="file-input"
    :data-variant="variant"
    :data-density="density"
    :data-disabled="isDisabled ? '' : undefined"
    :data-readonly="isReadonly ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    :data-focused="isFocused ? '' : undefined"
    :data-active="isActive ? '' : undefined"
    :data-dirty="isDirty ? '' : undefined"
    :data-has-label="showLabel ? '' : undefined"
  >
    <div v-if="prependIcon" class="vt-text-field__prepend">
      <VtIcon
        :icon="resolveIcon(prependIcon)"
        size="24"
        label="选择文件"
        :disabled="isDisabled"
        @click="onClickPrepend"
      />
    </div>

    <div class="vt-text-field__control">
      <div class="vt-text-field__field" @mousedown="onControlMousedown" @click="onControlClick">
        <div class="vt-text-field__main">
          <label v-if="showLabel" :id="labelId" class="vt-text-field__label" :for="fieldId">
            <slot name="label">{{ label }}</slot>
          </label>
          <div class="vt-file-input__selection">
            <template v-if="isDirty">
              <template v-if="chips">
                <VtChip
                  v-for="(file, index) in files"
                  :key="`${file.name}-${file.size}-${file.lastModified}-${index}`"
                  class="vt-file-input__chip"
                  size="small"
                >
                  {{ file.name }}
                </VtChip>
              </template>
              <span v-else class="vt-file-input__selection-text">{{ fileNames.join(', ') }}</span>
            </template>
            <span v-else-if="placeholder" class="vt-file-input__placeholder">
              {{ placeholder }}
            </span>
          </div>
        </div>

        <button
          v-if="clearable && isDirty && !isDisabled && !isReadonly"
          type="button"
          class="vt-text-field__clearable"
          aria-label="清空文件"
          @mousedown.prevent.stop
          @click.stop="onClear"
        >
          <VtIcon :icon="defaultIcons.clear" size="20" aria-hidden="true" />
        </button>

        <input
          ref="inputRef"
          v-bind="inputAttrs"
          :id="fieldId"
          class="vt-file-input__input"
          type="file"
          :accept="accept"
          :multiple="multiple"
          :required="isRequired || undefined"
          :disabled="isDisabled || undefined"
          :readonly="isReadonly || undefined"
          :aria-readonly="isReadonly ? 'true' : undefined"
          :aria-invalid="isInvalid ? 'true' : undefined"
          :aria-describedby="describedBy"
          @click.stop="onInputClick"
          @change="onFileChange"
          @focus="onInputFocus"
          @blur="onInputBlur"
        />
      </div>

      <div v-if="showOwnDetails" class="vt-text-field__details">
        <div :id="messagesId" class="vt-text-field__messages" role="alert" aria-live="polite">
          <template v-if="hasMessages">
            <div
              v-for="(message, index) in displayMessages"
              :key="index"
              class="vt-text-field__message"
            >
              {{ message }}
            </div>
          </template>
        </div>
        <slot name="details" v-bind="slotProps" />
      </div>
    </div>
  </div>
</template>
