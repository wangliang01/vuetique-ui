<script setup lang="ts">
/**
 * CheckboxRoot —— 无头复选框（0 行视觉 CSS）
 *
 * 渲染 <button role="checkbox">（WAI-ARIA checkbox 模式）：aria-checked = true / false / "mixed"，
 * 点击或 Space 切换，半选态点击后变为选中态；name 存在时渲染隐藏 checkbox 参与原生表单提交；
 * 在 FormField 内自动接上 id、aria-describedby、aria-invalid、required、disabled。
 */
import { computed, provide, toRef } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useControllableState } from '../../internal/useControllableState'
import { useVtId } from '../../internal/useId'
import { useFormField } from '../../internal/formField'
import { CheckboxKey, type CheckboxContext, type CheckboxState } from './context'

defineOptions({ name: 'CheckboxRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model）：true / false / 'indeterminate'。不传则为非受控 */
    modelValue?: CheckboxState
    /** 非受控初始值 */
    defaultValue?: CheckboxState
    /** 不传则继承 FormField 的 disabled；显式传 false 可关闭继承 */
    disabled?: boolean
    /** 校验失败（视觉 + aria-invalid）；不传则继承 FormField（有 error 即失败） */
    invalid?: boolean
    required?: boolean
    /** 表单字段名；传入后渲染隐藏 checkbox，随原生表单提交 */
    name?: string
    /** 表单提交的值（选中时生效） */
    value?: string
    /** 覆盖 FormField 分配的 id */
    id?: string
    asChild?: boolean
    as?: string
  }>(),
  {
    // 必须显式写 undefined：否则 Boolean prop 会被转成 false，非受控模式会被误判为受控
    modelValue: undefined,
    defaultValue: false,
    // 显式 undefined：Boolean prop 未传会被转成 false，就分不清「没传（继承 FormField）」和「显式 false」
    disabled: undefined,
    invalid: undefined,
    required: undefined,
    value: 'on',
    asChild: false,
    as: 'button'
  }
)

const emit = defineEmits<{
  // 点击只会产生 true / false（半选点击 → true）；'indeterminate' 只能通过 v-model / defaultValue 传入
  'update:modelValue': [value: boolean]
}>()

const field = useFormField()
const fallbackId = useVtId('vt-checkbox')

const [checked, setChecked] = useControllableState<CheckboxState>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next === true)
})

const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)
const isInvalid = computed(() => props.invalid ?? field?.invalid.value ?? false)
const fieldId = computed(() => props.id ?? field?.id.value ?? fallbackId)

provide(CheckboxKey, {
  checked,
  disabled: isDisabled
} as CheckboxContext)

const state = computed(() =>
  checked.value === 'indeterminate' ? 'indeterminate' : checked.value ? 'checked' : 'unchecked'
)
const ariaChecked = computed(() => (checked.value === 'indeterminate' ? 'mixed' : checked.value))

function toggle() {
  if (isDisabled.value) return
  // 半选 → 选中；选中 → 未选；未选 → 选中
  setChecked(checked.value === true ? false : true)
}

function handleKeyDown(event: KeyboardEvent) {
  if (isDisabled.value) return
  // WAI-ARIA：checkbox 用 Space 切换（Enter 交给 button 原生 click）
  if (event.key === ' ') {
    event.preventDefault()
    toggle()
  }
}
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    :type="asChild ? undefined : 'button'"
    :disabled="!asChild && isDisabled ? true : undefined"
    :id="fieldId"
    role="checkbox"
    data-vt-part="checkbox"
    :aria-checked="ariaChecked"
    :aria-disabled="isDisabled || undefined"
    :aria-invalid="isInvalid || undefined"
    :aria-describedby="field?.describedBy.value"
    :aria-required="isRequired || undefined"
    :data-state="state"
    :data-disabled="isDisabled ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    @click="toggle"
    @keydown="handleKeyDown"
  >
    <slot :checked="checked" :state="state" />
  </Primitive>

  <!-- 表单集成：隐藏 checkbox 只在选中态被 FormData 收录（半选不算选中） -->
  <input
    v-if="name && !asChild"
    type="checkbox"
    :name="name"
    :value="value"
    :checked="checked === true"
    :disabled="isDisabled"
    :required="isRequired"
    tabindex="-1"
    aria-hidden="true"
    style="
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      border: 0;
    "
    @change="toggle"
  />
</template>
