<script setup lang="ts">
/**
 * InputRoot —— 无头输入框（原生 <input> + 受控 v-model + FormField 自动关联）
 *
 * 受控 / 非受控统一走 useControllableState；中文输入法组合期间（compositionstart → end）
 * 不把中间拼音写进状态，组合结束才提交最终文本。
 * 输出 data-vt-part="input"、data-disabled / data-invalid / data-readonly，
 * 并在 FormField 内自动接上 id、aria-describedby、aria-invalid、required、disabled。
 */
import { computed, useAttrs } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useControllableState } from '../../internal/useControllableState'
import { useVtId } from '../../internal/useId'
import { useFormField } from '../../internal/formField'

defineOptions({ name: 'InputRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model）。不传则用 defaultValue 进入非受控模式 */
    modelValue?: string
    defaultValue?: string
    /** 不传则继承 FormField 的 disabled；显式传 false 可关闭继承 */
    disabled?: boolean
    readonly?: boolean
    /** 校验失败（视觉 + aria-invalid）；不传则继承 FormField（有 error 即失败） */
    invalid?: boolean
    required?: boolean
    /** 覆盖 FormField 分配的 id */
    id?: string
    asChild?: boolean
    as?: string
  }>(),
  {
    modelValue: undefined,
    defaultValue: '',
    // 这三个必须显式 undefined：Vue 的 Boolean prop 未传会被转成 false，
    // 就分不清「没传（继承 FormField）」和「显式传 false（关闭继承）」
    disabled: undefined,
    readonly: false,
    invalid: undefined,
    required: undefined,
    asChild: false,
    as: 'input'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const attrs = useAttrs()
const field = useFormField()
const fallbackId = useVtId('vt-input')

const [value, setValue] = useControllableState<string>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next)
})

// 输入法组合期间不提交中间值（否则受控 value 回写会打断拼音输入）
let composing = false
function onCompositionStart() {
  composing = true
}
function onCompositionEnd(event: CompositionEvent) {
  composing = false
  setValue((event.target as HTMLInputElement).value)
}
function onInput(event: Event) {
  if (composing) return
  setValue((event.target as HTMLInputElement).value)
}

const inputId = computed(() => props.id ?? field?.id.value ?? fallbackId)
const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)
const isInvalid = computed(() => props.invalid ?? field?.invalid.value ?? false)
const describedBy = computed(
  () => (attrs['aria-describedby'] as string | undefined) ?? field?.describedBy.value
)
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    :id="inputId"
    :value="value"
    :disabled="isDisabled || undefined"
    :readonly="readonly || undefined"
    :required="isRequired || undefined"
    :aria-invalid="isInvalid || undefined"
    :aria-describedby="describedBy"
    data-vt-part="input"
    :data-disabled="isDisabled ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    :data-readonly="readonly ? '' : undefined"
    @input="onInput"
    @compositionstart="onCompositionStart"
    @compositionend="onCompositionEnd"
  />
</template>
