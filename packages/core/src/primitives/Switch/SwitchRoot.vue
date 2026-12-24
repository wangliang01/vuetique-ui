<script setup lang="ts">
/**
 * SwitchRoot —— 无头 Switch（0 行视觉 CSS）
 *
 * 职责：WAI-ARIA（role="switch" / aria-checked）、状态翻转、键盘（Space / Enter）、
 * 受控 / 非受控、表单集成（name → 隐藏 checkbox 参与原生表单提交）、输出 data-vt-part / data-state。
 * 样式由皮肤层认 data-* 钩子完成（见 @vuetique/ui）。
 */
import { provide, toRef } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useControllableState } from '../../internal/useControllableState'
import { SwitchKey, type SwitchContext } from './context'

defineOptions({ name: 'SwitchRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model）。不传则用 defaultValue 进入非受控模式 */
    modelValue?: boolean
    /** 非受控模式的初始值 */
    defaultValue?: boolean
    disabled?: boolean
    /** 表单字段名；传入后渲染隐藏 checkbox，随原生表单一起提交 */
    name?: string
    /** 表单提交的值（开启时生效） */
    value?: string
    required?: boolean
    /** 把属性合并到唯一子元素上，而不是渲染自己的 <button> */
    asChild?: boolean
    /** 渲染的标签，默认 button */
    as?: string
  }>(),
  {
    // 必须显式写 undefined：否则 Vue 的 Boolean prop 规则会把未传的 modelValue 转成 false，
    // useControllableState 会把「没传」误判为「受控为 false」
    modelValue: undefined,
    defaultValue: false,
    disabled: false,
    value: 'on',
    required: false,
    asChild: false,
    as: 'button'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const [checked, setChecked] = useControllableState<boolean>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (value) => emit('update:modelValue', value)
})

provide(SwitchKey, {
  checked,
  disabled: toRef(props, 'disabled')
} as SwitchContext)

function toggle() {
  if (props.disabled) return
  setChecked(!checked.value)
}

function handleKeyDown(event: KeyboardEvent) {
  if (props.disabled) return
  // WAI-ARIA：Switch 用 Space / Enter 切换
  if (event.key === ' ' || event.key === 'Enter') {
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
    :disabled="!asChild && disabled ? true : undefined"
    role="switch"
    data-vt-part="switch-root"
    :aria-checked="checked"
    :aria-disabled="disabled || undefined"
    :data-state="checked ? 'checked' : 'unchecked'"
    :data-disabled="disabled ? '' : undefined"
    @click="toggle"
    @keydown="handleKeyDown"
  >
    <slot :checked="checked" :disabled="disabled" />
  </Primitive>

  <!-- 表单集成：隐藏 checkbox 只在 checked 时被 FormData 收录 -->
  <input
    v-if="name && !asChild"
    type="checkbox"
    :name="name"
    :value="value"
    :checked="checked"
    :disabled="disabled"
    :required="required"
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
