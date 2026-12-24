<script setup lang="ts">
/**
 * RadioGroupRoot —— 无头单选组（role="radiogroup"，0 行视觉 CSS）
 *
 * 职责：受控 / 非受控 v-model、组级 disabled / required / invalid、name 时渲染隐藏 input
 * 参与原生表单提交、方向键移动并选中（由子项委托给这里的 move，按 DOM 顺序跳过禁用项，
 * 默认循环）、输出 data-vt-part / data-orientation 等钩子。
 * 在 FormField 内自动接上 aria-labelledby（label 的 id）、aria-describedby、aria-invalid。
 */
import { computed, provide, toRef, useAttrs } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useControllableState } from '../../internal/useControllableState'
import { useCollection } from '../../internal/Collection'
import { useFormField } from '../../internal/formField'
import { RadioGroupKey, type RadioGroupContext, type RadioGroupOrientation } from './context'

defineOptions({ name: 'RadioGroupRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model）。不传则为非受控 */
    modelValue?: string
    /** 非受控初始值；空字符串表示未选 */
    defaultValue?: string
    /** 不传则继承 FormField 的 disabled；显式传 false 可关闭继承 */
    disabled?: boolean
    required?: boolean
    invalid?: boolean
    /** 表单字段名：传入后渲染隐藏 input（未选不提交，与原生 radio 一致） */
    name?: string
    /** 排列方向：决定方向键用上下还是左右 */
    orientation?: RadioGroupOrientation
    /** 末尾继续按方向键是否回到第一项 */
    loop?: boolean
    /** 覆盖 FormField 分配的 id（label 的 for 指向它） */
    id?: string
    asChild?: boolean
    as?: string
  }>(),
  {
    modelValue: undefined,
    defaultValue: '',
    // 显式 undefined：Boolean prop 未传会被转成 false，就分不清「没传（继承 FormField）」和「显式 false」
    disabled: undefined,
    required: undefined,
    invalid: undefined,
    orientation: 'vertical',
    loop: true,
    asChild: false,
    as: 'div'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const field = useFormField()
const collection = useCollection()
const attrs = useAttrs()

/** 显式传入的 aria-labelledby 优先，其次才是 FormField 的标签 */
const labelledby = computed(
  () => (attrs['aria-labelledby'] as string | undefined) ?? field?.labelId.value
)

const [value, setValue] = useControllableState<string>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next)
})

const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)
const isInvalid = computed(() => props.invalid ?? field?.invalid.value ?? false)
const rootId = computed(() => props.id ?? field?.id.value)

function select(next: string) {
  if (isDisabled.value) return
  setValue(next)
}

function move(fromId: string, direction: 1 | -1): boolean {
  if (isDisabled.value) return false
  const items = collection.items.value
  let index = items.findIndex((item) => item.id === fromId)
  if (index === -1) return false
  for (let step = 0; step < items.length; step++) {
    let next = index + direction
    if (next >= items.length) {
      if (!props.loop) return false
      next = 0
    } else if (next < 0) {
      if (!props.loop) return false
      next = items.length - 1
    }
    index = next
    const candidate = items[index]
    if (candidate.getDisabled()) continue
    setValue(candidate.getValue())
    candidate.getElement()?.focus()
    return true
  }
  return false
}

provide(RadioGroupKey, {
  value,
  disabled: isDisabled,
  required: isRequired,
  orientation: toRef(props, 'orientation'),
  loop: toRef(props, 'loop'),
  collection,
  select,
  move
} as RadioGroupContext)
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    :id="rootId"
    role="radiogroup"
    data-vt-part="radio-group"
    :aria-orientation="orientation"
    :aria-disabled="isDisabled || undefined"
    :aria-required="isRequired || undefined"
    :aria-invalid="isInvalid || undefined"
    :aria-labelledby="labelledby"
    :aria-describedby="field?.describedBy.value"
    :data-orientation="orientation"
    :data-disabled="isDisabled ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
  >
    <slot :value="value" :disabled="isDisabled" />
  </Primitive>

  <!-- 表单集成：未选时不渲染，与原生 radio 一致 -->
  <input
    v-if="name && !asChild && value !== ''"
    type="hidden"
    :name="name"
    :value="value"
    :disabled="isDisabled"
  />
</template>
