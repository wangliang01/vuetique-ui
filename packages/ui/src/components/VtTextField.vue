<script setup lang="ts">
/**
 * VtTextField —— 默认皮肤文本输入框（对齐 Vuetify 3.6 VTextField / VInput / VField）。
 *
 * 结构：.vt-text-field（prepend + control[field(prepend-inner / label + input / clear / append-inner) + details] + append）。
 * 变体：outlined / underlined / plain / solo / filled；密度：default / comfortable / compact。
 * 行为对齐原版：label 随聚焦或非空值浮起；placeholder 只在字段激活后显示（persistent-placeholder 可强制激活）；
 * 聚焦/失焦触发校验（validate-on 可覆盖）；rules 返回 true 通过、字符串 / false 为错误；
 * hint 在聚焦或 persistent-hint 时显示，error-messages / 校验错误优先；counter 跟随 maxlength / counter 上限并在聚焦或 persistent-counter 时显示；
 * clearable 在激活且非空时出现，点击清空为 null 并回调 onClick:clear；
 * prepend / append / prepend-inner / append-inner 图标与同名插槽（点击回调 onClick:prepend / append / prependInner / appendInner）。
 *
 * 与 VtFormField / VtForm（票据 34）协作：
 *   - id / required / disabled 默认继承 VtFormField 上下文，显式 prop 优先；
 *   - 字段内且未自带 hint / messages / errorMessages / counter / details 时，rules 错误写入 field.ruleErrors，
 *     字符数写入 field.charCount，由 VtFormField 展示；自带详情时由本组件展示，不再向 FormField 转发错误；
 *   - 注册到 VtForm，form.validate() / reset() / resetValidation() 统一驱动。
 */
import {
  computed,
  mergeProps,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useSlots,
  watch,
  type CSSProperties
} from 'vue'
import { InputRoot, useControllableState, useFormField, useVtId } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { useForm, type FormRegistration } from './formContext'
import { defaultIcons } from '../icons'
import type { TextFieldProps } from './types'

defineOptions({ name: 'VtTextField', inheritAttrs: false })

type ClickHandler = (event: Event) => void

const props = withDefaults(defineProps<TextFieldProps>(), {
  modelValue: undefined,
  defaultValue: null,
  label: undefined,
  variant: 'outlined',
  density: 'comfortable',
  color: 'primary',
  clearable: false,
  clearIcon: '$clear',
  persistentClear: false,
  rules: () => [],
  hint: undefined,
  persistentHint: false,
  placeholder: undefined,
  persistentPlaceholder: false,
  messages: () => [],
  errorMessages: () => [],
  // 显式 undefined：不传就继承 FormField（Boolean prop 未传默认会被转成 false）
  error: undefined,
  hideDetails: 'auto',
  maxErrors: 1,
  validateOn: undefined,
  type: 'text',
  singleLine: false,
  prefix: undefined,
  suffix: undefined,
  active: false,
  dirty: false,
  prependIcon: undefined,
  appendIcon: undefined,
  prependInnerIcon: undefined,
  appendInnerIcon: undefined,
  counter: undefined,
  counterValue: undefined,
  persistentCounter: false,
  maxlength: undefined,
  readonly: false,
  disabled: undefined,
  required: undefined,
  id: undefined,
  autofocus: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
  'update:focused': [focused: boolean]
  'click:control': [event: MouseEvent]
  'mousedown:control': [event: MouseEvent]
}>()

const attrs = useAttrs()
const slots = useSlots()
const field = useFormField()
const form = useForm()
const fallbackId = useVtId('vt-text-field')
const rootRef = ref<HTMLElement | null>(null)
const controlRef = ref<HTMLElement | null>(null)

const [value, setValue] = useControllableState<string | null>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next)
})
const displayValue = computed(() => value.value ?? '')

/* ---------- 状态派生 ---------- */
const fieldId = computed(() => props.id ?? field?.id.value ?? fallbackId)
const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isReadonly = computed(() => props.readonly)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)

const isFocused = ref(false)
const isDirty = computed(() => value.value != null && value.value !== '')
const dirty = computed(() => isDirty.value || props.dirty)

const activeTypes = ['color', 'file', 'time', 'date', 'datetime-local', 'week', 'month']
/** VTextField 自身的 active（类型强制激活 / persistent-placeholder / 聚焦 / active prop） */
const isActive = computed(
  () =>
    activeTypes.includes(props.type) ||
    props.persistentPlaceholder ||
    isFocused.value ||
    props.active
)
/** VField 的 active：自身 active 或非空值（决定 label 浮起） */
const fieldActive = computed(() => isActive.value || isDirty.value)

/* ---------- 校验状态（对齐 Vuetify useValidation） ---------- */
const internalErrorMessages = ref<string[]>([])
const isPristine = ref(true)
const isValidating = ref(false)

const flags = computed(() => {
  let raw = props.validateOn ?? form?.validateOn.value ?? 'input'
  raw = raw || 'input'
  const value = raw === 'lazy' ? 'input lazy' : raw
  const set = new Set(value.split(' '))
  return {
    blur: set.has('blur') || set.has('input'),
    input: set.has('input'),
    submit: set.has('submit'),
    lazy: set.has('lazy')
  }
})

function maxErrorsCount(): number {
  const count = Number(props.maxErrors)
  return Number.isFinite(count) ? Math.max(0, count) : 1
}

const errorMessagesProp = computed(() => wrapInArray(props.errorMessages))
const hasErrorMessagesProp = computed(() => {
  const value = props.errorMessages
  return typeof value === 'string' ? value.length > 0 : Array.isArray(value) && value.length > 0
})
const errorMessages = computed<string[]>(() => {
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

/** 是否把 rules 错误 / 字符数委托给外层 VtFormField 展示 */
const hasOwnDetailsRequest = computed(
  () =>
    Boolean(props.hint) ||
    wrapInArray(props.messages).length > 0 ||
    hasErrorMessagesProp.value ||
    Boolean(slots.details) ||
    hasCounter.value
)
const delegateToField = computed(() => Boolean(field) && !hasOwnDetailsRequest.value)

const isInvalid = computed(() => {
  if (isValid.value === false) return true
  if (props.error === false) return false
  return field?.invalid.value ?? false
})

/* ---------- 消息 / 详情 / counter ---------- */
const messagesId = computed(() => `${fieldId.value}-messages`)

const hasCounter = computed(
  () => Boolean(slots.counter) || (props.counter !== false && props.counter != null)
)

const counterValueResolved = computed<number | string>(() => {
  if (typeof props.counterValue === 'function') return props.counterValue(value.value)
  if (typeof props.counterValue === 'number') return props.counterValue
  return (value.value ?? '').toString().length
})

const counterMax = computed<number | string | undefined>(() => {
  if (props.maxlength !== undefined && props.maxlength !== '') return props.maxlength
  if (!props.counter || (typeof props.counter !== 'number' && typeof props.counter !== 'string')) {
    return undefined
  }
  return props.counter
})

const counterText = computed(() =>
  counterMax.value
    ? `${counterValueResolved.value} / ${counterMax.value}`
    : String(counterValueResolved.value)
)

const isCounterOver = computed(
  () =>
    Boolean(counterMax.value) &&
    !isDisabled.value &&
    parseFloat(String(counterValueResolved.value)) > parseFloat(String(counterMax.value))
)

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

/** 自身 details 是否展示：字段内委托给 VtFormField 时不重复渲染空 details */
const showOwnDetails = computed(() => {
  if (field && !hasOwnDetailsRequest.value) return false
  if (!props.hideDetails) return true
  if (props.hideDetails === 'auto') {
    return Boolean(hasMessages.value || slots.details || hasCounter.value)
  }
  return false
})

/* ---------- 可访问性关联 ---------- */
const describedBy = computed(() => {
  const ids: string[] = []
  if (showOwnDetails.value) ids.push(messagesId.value)
  if (field?.describedBy.value) ids.push(field.describedBy.value)
  const attrDescribedBy = attrs['aria-describedby']
  if (typeof attrDescribedBy === 'string' && attrDescribedBy) ids.push(attrDescribedBy)
  const unique = [...new Set(ids.flatMap((id) => id.split(' ').filter(Boolean)))]
  return unique.length > 0 ? unique.join(' ') : undefined
})

/* ---------- 插槽 / 图标 ---------- */
const hasOwnLabel = computed(() => Boolean(props.label) || Boolean(slots.label))
/** 外层 FormField 已有 label 时不再重复渲染自身 label */
const showLabel = computed(() => !props.singleLine && hasOwnLabel.value && !field?.labelId.value)
const hasPrepend = computed(() => Boolean(slots.prepend || props.prependIcon))
const hasAppend = computed(() => Boolean(slots.append || props.appendIcon))
const hasPrependInner = computed(() => Boolean(slots['prepend-inner'] || props.prependInnerIcon))
const hasClear = computed(() => Boolean(props.clearable || slots.clear))
const hasAppendInner = computed(() =>
  Boolean(slots['append-inner'] || props.appendInnerIcon || hasClear.value)
)

function resolveIcon(icon: string | undefined): string | undefined {
  if (!icon) return undefined
  if (icon.startsWith('$')) {
    const key = icon.slice(1) as keyof typeof defaultIcons
    return defaultIcons[key] ?? icon
  }
  return icon
}

/* ---------- 颜色 ---------- */
const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}
const semanticColor = computed(() =>
  props.color && SEMANTIC_COLORS.includes(props.color) ? props.color : undefined
)
const rootStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color?.trim()
  if (!color || semanticColor.value || !isCssColor(color)) return undefined
  return { '--vt-text-field-accent': color } as CSSProperties
})

/* ---------- 校验 / 重置（供 VtForm 调用） ---------- */
async function validate(silent = false): Promise<string[]> {
  const results: string[] = []
  isValidating.value = true
  try {
    for (const rule of props.rules) {
      if (results.length >= maxErrorsCount()) break
      const handler = typeof rule === 'function' ? rule : () => rule
      const result = await handler(value.value)
      if (result === true) continue
      if (result !== false && typeof result !== 'string') {
        console.warn('[VtTextField] rules 必须返回 true / false / 字符串，已忽略：', result)
        continue
      }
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
  setValue(null)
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

// 字符数同步给 FormField 的 counter（无论是否委托都上报）
watch(
  value,
  (next) => {
    if (field?.charCount) field.charCount.value = (next ?? '').toString().length
  },
  { immediate: true }
)

// 值变化即时校验（validateOn 含 input 时）
watch(value, (next) => {
  if (!flags.value.input) return
  if (next != null) void validate()
})

/* ---------- 交互 ---------- */
function getInputElement(): HTMLInputElement | HTMLTextAreaElement | null {
  return rootRef.value?.querySelector('input, textarea') ?? null
}

function setFocused(next: boolean) {
  if (isFocused.value === next) return
  isFocused.value = next
  emit('update:focused', next)
}

function focusInput() {
  const input = getInputElement()
  if (input && document.activeElement !== input) input.focus()
  setFocused(true)
}

function focus() {
  focusInput()
}

function blur() {
  const input = getInputElement()
  if (input) input.blur()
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

function onInput(next: string) {
  // InputRoot 通过 update:modelValue 回调；受控 / 非受控统一走 setValue
  setValue(next)
}

function onInputEvent(event: Event) {
  const target = event.target
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    onInput(target.value)
  }
}

function onControlMousedown(event: MouseEvent) {
  emit('mousedown:control', event)
  const input = getInputElement()
  if (event.target === input) return
  focusInput()
  event.preventDefault()
}

function onControlClick(event: MouseEvent) {
  focusInput()
  emit('click:control', event)
}

function onClear(event: Event) {
  event.stopPropagation()
  focusInput()
  nextTick(() => {
    setValue(null)
    props['onClick:clear']?.(event)
  })
}

function onKeydownClear(event: KeyboardEvent) {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  event.stopPropagation()
  onClear(new MouseEvent('click'))
}

/* ---------- 插槽作用域（对齐 Vuetify） ---------- */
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

const fieldSlotProps = computed(() => ({
  isActive: fieldActive.value,
  isFocused: isFocused.value,
  controlRef,
  blur,
  focus
}))

const labelSlotProps = computed(() => ({
  ...fieldSlotProps.value,
  label: props.label,
  props: { for: fieldId.value }
}))

const clearSlotProps = computed(() => ({
  ...fieldSlotProps.value,
  props: {
    onKeydown: onKeydownClear,
    onFocus: focus,
    onBlur: blur,
    onClick: onClear
  }
}))

const counterSlotProps = computed(() => ({
  counter: counterText.value,
  max: counterMax.value,
  value: counterValueResolved.value
}))

const inputSlotProps = computed(() => ({
  ...fieldSlotProps.value,
  props: mergeProps(inputAttrs.value, {
    id: fieldId.value,
    class: 'vt-text-field__input',
    type: props.type,
    value: displayValue.value,
    placeholder: props.placeholder,
    maxlength: props.maxlength,
    autofocus: props.autofocus || undefined,
    disabled: isDisabled.value,
    readonly: isReadonly.value,
    required: isRequired.value,
    'aria-invalid': isInvalid.value ? 'true' : undefined,
    'aria-describedby': describedBy.value,
    onInput: onInputEvent,
    onFocus: onInputFocus,
    onBlur: onInputBlur
  })
}))

const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})

/** 有点击回调时才给 VtIcon 加 onClick（VtIcon 依据 attrs.onClick 判定可点击 / role=button） */
function iconActionProps(handler: ClickHandler | undefined, label: string) {
  return handler ? { onClick: handler, label } : {}
}

/** 原生属性绑定到 InputRoot；class / style 留在根节点 */
function wrapInArray<T>(target: T | T[] | undefined | null): T[] {
  if (target == null) return []
  return Array.isArray(target) ? target : [target]
}

defineExpose({
  focus,
  blur,
  reset,
  resetValidation,
  validate,
  isValid,
  errorMessages: computed(() => displayMessages.value),
  inputRef: computed(() => getInputElement())
})
</script>

<template>
  <div
    ref="rootRef"
    class="vt-text-field"
    :class="attrs.class"
    :style="[attrs.style, rootStyle]"
    :data-vt-part="'text-field'"
    :data-variant="variant"
    :data-density="density"
    :data-color="semanticColor"
    :data-disabled="isDisabled ? '' : undefined"
    :data-readonly="isReadonly ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    :data-focused="isFocused ? '' : undefined"
    :data-active="fieldActive ? '' : undefined"
    :data-dirty="dirty ? '' : undefined"
    :data-has-label="showLabel ? '' : undefined"
    :data-persistent-clear="persistentClear ? '' : undefined"
  >
    <div v-if="hasPrepend" class="vt-text-field__prepend">
      <slot name="prepend" v-bind="slotProps" />
      <VtIcon
        v-if="prependIcon"
        :icon="resolveIcon(prependIcon)"
        size="24"
        v-bind="iconActionProps(props['onClick:prepend'], '前置操作')"
      />
    </div>

    <div class="vt-text-field__control">
      <div
        ref="controlRef"
        class="vt-text-field__field"
        @mousedown="onControlMousedown"
        @click="onControlClick"
      >
        <div v-if="hasPrependInner" class="vt-text-field__prepend-inner">
          <VtIcon
            v-if="prependInnerIcon"
            :icon="resolveIcon(prependInnerIcon)"
            v-bind="iconActionProps(props['onClick:prependInner'], '前置内部操作')"
          />
          <slot name="prepend-inner" v-bind="fieldSlotProps" />
        </div>

        <div class="vt-text-field__main">
          <label v-if="showLabel" class="vt-text-field__label" :for="fieldId">
            <slot name="label" v-bind="labelSlotProps">{{ label }}</slot>
          </label>

          <span v-if="prefix" class="vt-text-field__prefix">{{ prefix }}</span>
          <slot v-if="$slots.default" v-bind="inputSlotProps" />
          <InputRoot
            v-else
            :size="1"
            v-bind="inputAttrs"
            class="vt-text-field__input"
            :id="fieldId"
            :model-value="displayValue"
            :disabled="isDisabled"
            :readonly="isReadonly"
            :invalid="isInvalid"
            :required="isRequired"
            :type="type"
            :placeholder="placeholder"
            :maxlength="maxlength"
            :autofocus="autofocus || undefined"
            :aria-describedby="describedBy"
            @update:model-value="onInput"
            @focus="onInputFocus"
            @blur="onInputBlur"
          />
          <span v-if="suffix" class="vt-text-field__suffix">{{ suffix }}</span>
        </div>

        <div
          v-if="hasClear"
          v-show="dirty"
          class="vt-text-field__clearable"
          @mousedown.prevent.stop
        >
          <slot name="clear" v-bind="clearSlotProps">
            <VtIcon
              :icon="resolveIcon(clearIcon)"
              size="20"
              label="清空"
              :disabled="isDisabled"
              data-vt-part="clear"
              @click="onClear"
              @keydown="onKeydownClear"
            />
          </slot>
        </div>

        <div v-if="hasAppendInner" class="vt-text-field__append-inner">
          <slot name="append-inner" v-bind="fieldSlotProps" />
          <VtIcon
            v-if="appendInnerIcon"
            :icon="resolveIcon(appendInnerIcon)"
            v-bind="iconActionProps(props['onClick:appendInner'], '后置内部操作')"
          />
        </div>
      </div>

      <div v-if="showOwnDetails" class="vt-text-field__details">
        <div :id="messagesId" class="vt-text-field__messages" role="alert" aria-live="polite">
          <template v-if="hasMessages">
            <div
              v-for="(message, index) in displayMessages"
              :key="index"
              class="vt-text-field__message"
            >
              <slot name="message" :message="message">{{ message }}</slot>
            </div>
          </template>
        </div>
        <slot name="details" v-bind="slotProps" />
        <span
          v-if="hasCounter"
          v-show="persistentCounter || isFocused"
          class="vt-text-field__counter"
          :data-over="isCounterOver ? '' : undefined"
        >
          <slot name="counter" v-bind="counterSlotProps">{{ counterText }}</slot>
        </span>
      </div>
    </div>

    <div v-if="hasAppend" class="vt-text-field__append">
      <VtIcon
        v-if="appendIcon"
        :icon="resolveIcon(appendIcon)"
        size="24"
        v-bind="iconActionProps(props['onClick:append'], '后置操作')"
      />
      <slot name="append" v-bind="slotProps" />
    </div>
  </div>
</template>
