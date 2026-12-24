<script setup lang="ts">
/**
 * VtField —— 对齐 Vuetify 3.6 VField：字段外壳（label + 控件插槽 + 前置 / 后置内部图标 + 清空）。
 *
 * 默认插槽拿到 { isActive, isFocused, focus, blur, controlRef, props: { id, class: 'vt-input-field__input',
 * 'aria-describedby' } }，把 props 绑到原生 input / textarea 即接上 label 的 for 与消息关联。
 * label 插槽拿到 { ...slotProps, label, props: { for } }。
 * 只负责外壳与状态（active / dirty / error / disabled / variant 等 data-* 钩子），
 * 校验与消息由外层 VtInput 负责；label 浮起 / 变体样式与 VtTextField 共用 .vt-text-field 外壳样式。
 */
import { computed, ref, useAttrs, useSlots, type ComputedRef, type CSSProperties } from 'vue'
import { useVtId } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import type { TextFieldVariant } from './types'

defineOptions({ name: 'VtField', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    active?: boolean
    dirty?: boolean
    focused?: boolean
    error?: boolean
    disabled?: boolean | null
    clearable?: boolean
    clearIcon?: string
    persistentClear?: boolean
    prependInnerIcon?: string
    appendInnerIcon?: string
    variant?: TextFieldVariant
    centerAffix?: boolean
    flat?: boolean
    singleLine?: boolean
    color?: string
    bgColor?: string
    'onUpdate:focused'?: (focused: boolean) => void
    'onClick:clear'?: (event: Event) => void
    'onClick:appendInner'?: (event: Event) => void
    'onClick:prependInner'?: (event: Event) => void
  }>(),
  {
    id: undefined,
    label: undefined,
    active: false,
    dirty: false,
    // 显式 undefined：受控/非受控二态；默认 false 会让 focus() / blur() 永远无效
    focused: undefined,
    error: false,
    // 显式 undefined：Boolean prop 不传时 Vue 会转成 false
    disabled: undefined,
    clearable: false,
    clearIcon: '$clear',
    persistentClear: false,
    prependInnerIcon: undefined,
    appendInnerIcon: undefined,
    variant: 'filled',
    centerAffix: undefined,
    flat: false,
    singleLine: false,
    color: undefined,
    bgColor: undefined,
    'onUpdate:focused': undefined,
    'onClick:clear': undefined,
    'onClick:appendInner': undefined,
    'onClick:prependInner': undefined
  }
)

const attrs = useAttrs()
const slots = useSlots()
const fallbackId = useVtId('input')
const id = computed(() => props.id || fallbackId)
const messagesId = computed(() => `${id.value}-messages`)

const isActive = computed(() => props.dirty || props.active)
const hasLabel = computed(() => !props.singleLine && Boolean(props.label || slots.label))
const isPlainOrUnderlined = computed(() => ['plain', 'underlined'].includes(props.variant))

/* ---------- 聚焦状态（focused prop 受控，focus() / blur() 通过 update:focused 通知） ----------
 * focus() / blur() 总是 emit（对父组件是「请求」）；渲染态在非受控时由内部 ref 决定。 */
const internalFocused = ref(false)
const isFocused = computed(() => props.focused ?? internalFocused.value)

function focus() {
  internalFocused.value = true
  props['onUpdate:focused']?.(true)
}

function blur() {
  internalFocused.value = false
  props['onUpdate:focused']?.(false)
}

const controlRef = ref<HTMLElement | null>(null)

/* ---------- 插槽 / 图标 ---------- */
const hasPrepend = computed(() => Boolean(slots['prepend-inner'] || props.prependInnerIcon))
const hasClear = computed(() => Boolean(props.clearable || slots.clear))
const hasAppend = computed(() =>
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

/** 有点击回调时才给 VtIcon 加 onClick + 可访问名称（VtIcon 据此判定 role=button） */
function iconActionProps(handler: ((event: Event) => void) | undefined, label: string) {
  return handler ? { onClick: handler, label } : {}
}

const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}
const semanticColor = computed(() =>
  props.color && SEMANTIC_COLORS.includes(props.color) ? props.color : undefined
)

const rootStyle = computed<CSSProperties | undefined>(() => {
  const style: Record<string, string> = {}
  if (props.bgColor) style['--vt-input-field-bg'] = props.bgColor
  // 与 text-field.css 共用令牌：只有自定义 CSS 颜色才写内联强调色（语义色走 data-color）
  const color = props.color?.trim()
  if (color && !semanticColor.value && isCssColor(color)) style['--vt-text-field-accent'] = color
  return Object.keys(style).length ? (style as CSSProperties) : undefined
})

/* ---------- 插槽作用域（对齐 Vuetify） ---------- */
const slotProps = computed(() => ({
  isActive: isActive.value,
  isFocused: isFocused.value,
  controlRef,
  blur,
  focus
}))

const inputProps = computed(() => ({
  id: id.value,
  class: 'vt-input-field__input',
  'aria-describedby': messagesId.value
}))

const labelSlotProps = computed(() => ({
  ...slotProps.value,
  label: props.label,
  props: { for: id.value }
}))

const clearSlotProps = computed(() => ({
  ...slotProps.value,
  props: {
    onKeydown: onKeydownClear,
    onFocus: focus,
    onBlur: blur,
    onClick: props['onClick:clear']
  }
}))

function onKeydownClear(event: KeyboardEvent) {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  event.stopPropagation()
  props['onClick:clear']?.(new MouseEvent('click'))
}

/** Vuetify：点击外壳时若焦点不在当前元素上，阻止默认行为，避免 label / 控件二次触发 */
function onRootClick(event: MouseEvent) {
  const external = attrs.onClick as ((event: MouseEvent) => void) | undefined
  external?.(event)
  if (event.target !== document.activeElement) event.preventDefault()
}

const restAttrs = computed(() => {
  const { class: _class, style: _style, onClick: _onClick, ...rest } = attrs
  return rest
})
</script>

<template>
  <div
    v-bind="restAttrs"
    ref="controlRef"
    class="vt-input-field"
    :class="[
      attrs.class,
      { 'vt-input-field--prepended': hasPrepend, 'vt-input-field--appended': hasAppend }
    ]"
    :data-prepended="hasPrepend ? '' : undefined"
    :data-appended="hasAppend ? '' : undefined"
    :style="[attrs.style, rootStyle]"
    :data-variant="variant"
    :data-color="semanticColor"
    :data-active="isActive ? '' : undefined"
    :data-dirty="dirty ? '' : undefined"
    :data-focused="isFocused ? '' : undefined"
    :data-error="error ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :data-flat="flat ? '' : undefined"
    :data-single-line="singleLine ? '' : undefined"
    :data-no-label="hasLabel ? undefined : ''"
    :data-has-label="hasLabel ? '' : undefined"
    :data-has-background="bgColor ? '' : undefined"
    :data-persistent-clear="persistentClear ? '' : undefined"
    :data-center-affix="(centerAffix ?? !isPlainOrUnderlined) ? '' : undefined"
    @click="onRootClick"
  >
    <div v-if="hasPrepend" class="vt-input-field__prepend-inner">
      <VtIcon
        v-if="prependInnerIcon"
        :icon="resolveIcon(prependInnerIcon)"
        size="24"
        :disabled="Boolean(disabled)"
        v-bind="iconActionProps(props['onClick:prependInner'], '前置内部操作')"
      />
      <slot name="prepend-inner" v-bind="slotProps" />
    </div>

    <div class="vt-input-field__field">
      <label v-if="hasLabel" class="vt-input-field__label" :for="id">
        <slot name="label" v-bind="labelSlotProps">{{ label }}</slot>
      </label>
      <slot v-bind="{ ...slotProps, props: inputProps }" />
    </div>

    <div v-if="hasClear" v-show="dirty" class="vt-input-field__clearable" @mousedown.prevent.stop>
      <slot name="clear" v-bind="clearSlotProps">
        <VtIcon
          :icon="resolveIcon(clearIcon)"
          size="20"
          label="清空"
          :disabled="Boolean(disabled)"
          @click="props['onClick:clear']"
          @keydown="onKeydownClear"
        />
      </slot>
    </div>

    <div v-if="hasAppend" class="vt-input-field__append-inner">
      <slot name="append-inner" v-bind="slotProps" />
      <VtIcon
        v-if="appendInnerIcon"
        :icon="resolveIcon(appendInnerIcon)"
        size="24"
        :disabled="Boolean(disabled)"
        v-bind="iconActionProps(props['onClick:appendInner'], '后置内部操作')"
      />
    </div>

    <div class="vt-input-field__outline" />
  </div>
</template>
