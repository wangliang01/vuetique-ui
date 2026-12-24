<script setup lang="ts">
/**
 * VtFormField —— Vuetify 语义表单字段：label + 控件 + hint / counter / error。
 *
 * 通过 provideFormField 注入字段上下文（id / labelId / describedBy / invalid / required / disabled），
 * 内部控件自动接上，控件显式 prop 优先。校验规则（rules）放在控件上（如 VtTextField），
 * 控件校验后把错误写入上下文（ruleErrors），由本组件负责展示；VtForm 统一调用 validate() / reset()。
 */
import { computed, ref, useSlots } from 'vue'
import { provideFormField, useVtId } from '@vuetique/core'

defineOptions({ name: 'VtFormField', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    label?: string
    /** 辅助说明（Vuetify hint） */
    hint?: string
    /** 兼容旧 API：等价于 hint */
    description?: string
    /** 错误文案：显式设置时优先于 rules 校验结果 */
    error?: string
    /** 计数器：true 显示字符数，数字 / 字符串显示「字符数 / 上限」 */
    counter?: boolean | number | string
    required?: boolean
    disabled?: boolean
    /** 覆盖自动生成的字段 id（label 的 for 与控件的 id） */
    id?: string
  }>(),
  {
    label: undefined,
    hint: undefined,
    description: undefined,
    error: undefined,
    counter: undefined,
    required: false,
    disabled: false,
    id: undefined
  }
)

const slots = useSlots()
const autoId = useVtId('vt-field')
const fieldId = computed(() => props.id ?? autoId)
const labelId = computed(() => `${fieldId.value}-label`)
const hintId = computed(() => `${fieldId.value}-description`)
const errorId = computed(() => `${fieldId.value}-error`)
const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.label))

/** 控件写入的 rules 校验错误（如 VtTextField 的 rules） */
const ruleErrors = ref<string[]>([])
/** 控件写入的当前值字符数，用于 counter 展示；null 表示还没有控件上报 */
const charCount = ref<number | null>(null)

const hintText = computed(() => props.hint ?? props.description)
const hasHint = computed(() => Boolean(hintText.value))
const errorText = computed(() => props.error || ruleErrors.value[0] || '')

const describedBy = computed(() => {
  const ids: string[] = []
  if (hasHint.value) ids.push(hintId.value)
  if (errorText.value) ids.push(errorId.value)
  return ids.length > 0 ? ids.join(' ') : undefined
})

const counterText = computed(() => {
  if (props.counter === undefined || props.counter === false) return ''
  if (props.counter === true) return String(charCount.value ?? 0)
  return `${charCount.value ?? 0} / ${props.counter}`
})

provideFormField({
  id: fieldId,
  labelId: computed(() => (hasLabel.value ? labelId.value : undefined)),
  describedBy,
  invalid: computed(() => Boolean(errorText.value)),
  required: computed(() => props.required),
  disabled: computed(() => props.disabled),
  ruleErrors,
  charCount
})
</script>

<template>
  <div
    class="vt-field"
    :data-invalid="errorText ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <label v-if="hasLabel" :id="labelId" class="vt-field__label" :for="fieldId">
      <slot name="label">{{ label }}</slot>
      <span v-if="required" class="vt-field__required" aria-hidden="true">*</span>
    </label>
    <slot :id="fieldId" :invalid="Boolean(errorText)" :described-by="describedBy" />
    <div v-if="hasHint || counterText || errorText" class="vt-field__details">
      <p v-if="hasHint" :id="hintId" class="vt-field__description">{{ hintText }}</p>
      <span v-if="counterText" class="vt-field__counter" aria-hidden="true">{{ counterText }}</span>
      <p v-if="errorText" :id="errorId" class="vt-field__error" role="alert">{{ errorText }}</p>
    </div>
  </div>
</template>
