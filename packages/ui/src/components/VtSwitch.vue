<script setup lang="ts">
/**
 * VtSwitch —— Vuetify 语义开关：color / density / inset / trueValue / falseValue / label。
 * 内核状态来自 SwitchRoot（checked / disabled），v-model 任意类型的映射在皮肤层完成。
 */
import { computed, toRaw, useAttrs, useSlots, type CSSProperties } from 'vue'
import { SwitchRoot, SwitchThumb, useControllableState, useVtId } from '@vuetique/core'

defineOptions({ name: 'VtSwitch', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控模型值；不传则为非受控 */
    modelValue?: any
    /** 可访问名称 */
    label?: string
    /** 语义色名或 CSS 颜色 */
    color?: string
    /** 密度 */
    density?: 'default' | 'comfortable' | 'compact'
    /** inset 模式（默认开启，对齐 默认主题的 VSwitch 默认配置） */
    inset?: boolean
    /** trueValue / falseValue 对应的模型值 */
    trueValue?: any
    falseValue?: any
    /** trueValue 简写；同时也是原生表单提交值的来源 */
    value?: any
    disabled?: boolean
    /** 表单字段名；传入后渲染隐藏 checkbox */
    name?: string
    /** 透传为隐藏 checkbox 的 required */
    required?: boolean
  }>(),
  {
    modelValue: undefined,
    label: undefined,
    color: undefined,
    density: 'default',
    inset: true,
    trueValue: undefined,
    falseValue: undefined,
    value: undefined,
    disabled: false,
    name: undefined,
    required: false
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: any]
}>()

const attrs = useAttrs()
const slots = useSlots()

const semanticColors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
const semanticColor = computed(() =>
  props.color && semanticColors.includes(props.color) ? props.color : undefined
)

const trueValue = computed(() =>
  props.trueValue !== undefined ? props.trueValue : props.value !== undefined ? props.value : true
)
const falseValue = computed(() => (props.falseValue !== undefined ? props.falseValue : false))

const [value, setValue] = useControllableState<any>({
  prop: () => props.modelValue,
  defaultProp: falseValue.value,
  onChange: (next) => emit('update:modelValue', next)
})

const checked = computed(() => Object.is(toRaw(value.value), toRaw(trueValue.value)))

const rootStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color?.trim()
  if (!color || semanticColor.value) return undefined
  return {
    '--vt-switch-color': color,
    '--vt-switch-color-hover': color
  } as CSSProperties
})

const labelId = useVtId('vt-switch-label')
const fallbackControlId = useVtId('vt-switch-control')
const controlId = computed(() => (attrs.id as string | undefined) ?? fallbackControlId)
const ariaLabelledby = computed(() => {
  // 用户显式传入 aria-labelledby 时：原样回传（fallthrough 语义一致，不覆盖）
  if (attrs['aria-labelledby']) return attrs['aria-labelledby'] as string
  if (attrs['aria-label']) return undefined
  if (!props.label && !slots.label) return undefined
  return labelId
})

function onRootUpdate(nextChecked: boolean) {
  setValue(nextChecked ? trueValue.value : falseValue.value)
}
</script>

<template>
  <span class="vt-switch-group">
    <SwitchRoot
      v-bind="$attrs"
      :id="controlId"
      :model-value="checked"
      :disabled="disabled"
      :name="name"
      :value="String(trueValue)"
      :required="required"
      class="vt-switch"
      :data-density="density"
      :data-color="semanticColor"
      :data-inset="inset ? '' : undefined"
      :style="[attrs.style, rootStyle]"
      :aria-labelledby="ariaLabelledby"
      @update:model-value="onRootUpdate"
    >
      <SwitchThumb class="vt-switch__thumb">
        <slot name="thumb" :checked="checked" :disabled="disabled" />
      </SwitchThumb>
    </SwitchRoot>

    <label v-if="label || $slots.label" :for="controlId" :id="labelId" class="vt-switch__label">
      <slot name="label">{{ label }}</slot>
    </label>
  </span>
</template>
