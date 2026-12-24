<script setup lang="ts">
/**
 * BtnToggleRoot —— 无头按钮切换组（role="group"，0 行视觉 CSS）
 *
 * 行为对齐 Vuetify 3.6.13 VBtnToggle + useGroup：
 *   - modelValue 受控 / defaultValue 非受控；multiple 多选、mandatory 禁止取消
 *     （'force' 挂载时自动选第一项可用项）、max 上限、disabled 整组禁用
 *   - 子项（如 VtBtn）通过 useGroupItem(props, BtnToggleKey) 注册；未传 value 时
 *     用组内索引作为值
 *   - 插槽作用域与 Vuetify 一致：{ isSelected, next, prev, select, selected }
 */
import Primitive from '../../internal/Primitive.vue'
import { useGroup } from '../../internal/group'
import { BtnToggleKey } from './context'

defineOptions({ name: 'BtnToggleRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: unknown
    defaultValue?: unknown
    multiple?: boolean
    mandatory?: boolean | 'force'
    max?: number
    selectedClass?: string
    disabled?: boolean
    asChild?: boolean
    as?: string
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
    multiple: false,
    mandatory: false,
    max: undefined,
    selectedClass: undefined,
    disabled: false,
    asChild: false,
    as: 'div'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const group = useGroup(props, BtnToggleKey, (value) => emit('update:modelValue', value))
const { isSelected, next, prev, select, selectedValues, disabled } = group

defineExpose({
  next,
  prev,
  select,
  selected: selectedValues
})
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    role="group"
    data-vt-part="btn-toggle"
    :aria-disabled="disabled || undefined"
    :data-multiple="multiple ? '' : undefined"
    :data-mandatory="mandatory === 'force' ? 'force' : mandatory ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <slot
      :is-selected="isSelected"
      :next="next"
      :prev="prev"
      :select="select"
      :selected="selectedValues"
    />
  </Primitive>
</template>
