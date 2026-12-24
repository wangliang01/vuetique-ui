<script setup lang="ts">
/**
 * VtInput —— 对齐 Vuetify 3.6 VInput：校验 / 消息层外壳（prepend + control[默认插槽] + append + details）。
 *
 * 默认插槽拿到 { id, messagesId, isDirty, isDisabled, isReadonly, isPristine, isValid, isValidating,
 * reset, resetValidation, validate }（均为 ref，与 Vuetify 一致，模板里用 slotProps.id.value 取值）。
 * rules 通过 useInputValidation 执行并注册到 VtForm；hint 在聚焦时显示，error-messages / 校验错误优先；
 * hide-details 控制 details（auto：有消息或 details 插槽时才渲染）。
 * 字段控件（VtField）自己渲染 details，放在本组件里时应传 hide-details="auto"，避免两行消息。
 */
import { computed, useAttrs, useSlots, type CSSProperties } from 'vue'
import { useVtId } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import { useInputValidation, type InputValidationProps } from '../composables/useInputValidation'
import type { InputDensity, InputDirection } from './types'

defineOptions({ name: 'VtInput', inheritAttrs: false })

const props = withDefaults(
  defineProps<
    InputValidationProps & {
      id?: string
      appendIcon?: string
      prependIcon?: string
      hideDetails?: boolean | 'auto'
      hint?: string
      persistentHint?: boolean
      messages?: string | string[]
      direction?: InputDirection
      density?: InputDensity
      maxWidth?: number | string
      minWidth?: number | string
      width?: number | string
      'onClick:prepend'?: (event: Event) => void
      'onClick:append'?: (event: Event) => void
    }
  >(),
  {
    id: undefined,
    appendIcon: undefined,
    prependIcon: undefined,
    hideDetails: undefined,
    hint: undefined,
    persistentHint: false,
    messages: () => [],
    direction: 'horizontal',
    density: undefined,
    maxWidth: undefined,
    minWidth: undefined,
    width: undefined,
    'onClick:prepend': undefined,
    'onClick:append': undefined,
    // 显式 undefined：Boolean prop 不传时 Vue 会转成 false
    disabled: undefined,
    readonly: undefined,
    focused: undefined,
    error: undefined,
    validateOn: undefined,
    validationValue: undefined,
    modelValue: undefined,
    name: undefined,
    label: undefined,
    rules: () => [],
    errorMessages: () => [],
    maxErrors: 1
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: null): void
}>()

const attrs = useAttrs()
const slots = useSlots()
const fallbackId = useVtId('vt-input')
const id = computed(() => props.id || fallbackId)
const messagesId = computed(() => `${id.value}-messages`)

const validation = useInputValidation(props, id, (value) => emit('update:modelValue', value))
const {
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
} = validation

const slotProps = computed(() => ({
  id,
  messagesId,
  isDirty,
  isDisabled,
  isReadonly,
  isPristine,
  isValid,
  isValidating,
  reset,
  resetValidation,
  validate
}))

function wrapInArray(value: string | string[] | undefined): string[] {
  if (value == null) return []
  return Array.isArray(value) ? value : [value]
}

const messages = computed<string | string[]>(() => {
  if (
    wrapInArray(props.errorMessages).length ||
    (!isPristine.value && errorMessages.value.length)
  ) {
    return errorMessages.value
  }
  if (props.hint && (props.persistentHint || props.focused)) return props.hint
  return props.messages
})
const displayMessages = computed(() => wrapInArray(messages.value))
const hasMessages = computed(() => displayMessages.value.length > 0)
const hasDetails = computed(
  () =>
    !props.hideDetails ||
    (props.hideDetails === 'auto' && (hasMessages.value || Boolean(slots.details)))
)

const hasPrepend = computed(() => Boolean(slots.prepend || props.prependIcon))
const hasAppend = computed(() => Boolean(slots.append || props.appendIcon))

function resolveIcon(icon: string | undefined): string | undefined {
  if (!icon) return undefined
  if (icon.startsWith('$')) {
    const key = icon.slice(1) as keyof typeof defaultIcons
    return defaultIcons[key] ?? icon
  }
  return icon
}

/** 有点击回调时才给 VtIcon 加 onClick + 可访问名称（VtIcon 据此判定 role=button） */
function iconActionProps(handler: ((event: Event) => void) | undefined, label: string) {
  return handler ? { onClick: handler, label } : {}
}

const restAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})

/** 尺寸：数字按 px，字符串原样 */
function toCssUnit(value: number | string | undefined): string | undefined {
  if (value === undefined || value === '') return undefined
  return typeof value === 'number' || /^\d+(\.\d+)?$/.test(value) ? `${value}px` : value
}

const dimensionStyle = computed<CSSProperties | undefined>(() => {
  const style: CSSProperties = {}
  const maxWidth = toCssUnit(props.maxWidth)
  const minWidth = toCssUnit(props.minWidth)
  const width = toCssUnit(props.width)
  if (maxWidth) style.maxWidth = maxWidth
  if (minWidth) style.minWidth = minWidth
  if (width) style.width = width
  return Object.keys(style).length ? style : undefined
})

defineExpose({ validate, reset, resetValidation, isValid, errorMessages })
</script>

<template>
  <div
    v-bind="restAttrs"
    :class="[
      'vt-input',
      `vt-input--${direction}`,
      {
        'vt-input--error': isValid === false,
        'vt-input--dirty': isDirty,
        'vt-input--disabled': isDisabled,
        'vt-input--readonly': isReadonly
      },
      attrs.class
    ]"
    :data-density="density"
    :style="[dimensionStyle, attrs.style]"
  >
    <div v-if="hasPrepend" class="vt-input__prepend">
      <slot name="prepend" v-bind="slotProps" />
      <VtIcon
        v-if="prependIcon"
        :icon="resolveIcon(prependIcon)"
        size="24"
        :class="{ 'vt-input__icon--action': Boolean(props['onClick:prepend']) }"
        v-bind="iconActionProps(props['onClick:prepend'], '前置操作')"
      />
    </div>

    <div v-if="slots.default" class="vt-input__control">
      <slot v-bind="slotProps" />
    </div>

    <div v-if="hasAppend" class="vt-input__append">
      <VtIcon
        v-if="appendIcon"
        :icon="resolveIcon(appendIcon)"
        size="24"
        :class="{ 'vt-input__icon--action': Boolean(props['onClick:append']) }"
        v-bind="iconActionProps(props['onClick:append'], '后置操作')"
      />
      <slot name="append" v-bind="slotProps" />
    </div>

    <div v-if="hasDetails" class="vt-input__details">
      <div :id="messagesId" class="vt-input__messages" role="alert" aria-live="polite">
        <div v-for="(message, index) in displayMessages" :key="index" class="vt-input__message">
          <slot name="message" :message="message">{{ message }}</slot>
        </div>
      </div>
      <slot name="details" v-bind="slotProps" />
    </div>
  </div>
</template>
