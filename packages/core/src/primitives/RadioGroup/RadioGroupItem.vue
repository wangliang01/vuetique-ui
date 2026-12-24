<script setup lang="ts">
/**
 * RadioGroupItem —— 无头单选按钮（<button role="radio">）
 *
 * 挂载时向 RadioGroup 的 Collection 注册；Roving tabindex：
 * 可聚焦的选中项是 Tab 入口，没有选中项时第一个可用项是入口，其余 -1。
 * 方向键按 orientation 计算（vertical: ↓↑；horizontal: →←），选中与聚焦同步移动。
 */
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  type ComponentPublicInstance
} from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useVtId } from '../../internal/useId'
import { RadioGroupItemKey, useRadioGroupContext } from './context'

defineOptions({ name: 'RadioGroupItem', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 选中时提交的值 */
    value: string
    disabled?: boolean
    asChild?: boolean
    as?: string
  }>(),
  { disabled: false, asChild: false, as: 'button' }
)

const context = useRadioGroupContext()
const id = useVtId('vt-radio')
const primitiveRef = ref<ComponentPublicInstance | null>(null)

const isChecked = computed(() => context.value.value === props.value)
const isDisabled = computed(() => props.disabled || context.disabled.value)

function getElement(): HTMLElement | null {
  const el = primitiveRef.value?.$el
  return el instanceof HTMLElement ? el : null
}

let unregister: (() => void) | null = null

onMounted(() => {
  unregister = context.collection.register({
    id,
    getValue: () => props.value,
    getTextValue: () => props.value,
    getDisabled: () => isDisabled.value,
    getElement
  })
})

onBeforeUnmount(() => {
  unregister?.()
  unregister = null
})

provide(RadioGroupItemKey, { checked: isChecked, disabled: isDisabled })

const hasFocusableChecked = computed(() =>
  context.collection.items.value.some(
    (item) => item.getValue() === context.value.value && !item.getDisabled()
  )
)
const isFirstEnabled = computed(
  () => context.collection.items.value.find((item) => !item.getDisabled())?.id === id
)
const tabIndex = computed(() => {
  if (isDisabled.value) return -1
  if (isChecked.value) return 0
  return !hasFocusableChecked.value && isFirstEnabled.value ? 0 : -1
})

function handleClick() {
  if (isDisabled.value) return
  context.select(props.value)
}

function handleKeyDown(event: KeyboardEvent) {
  if (isDisabled.value) return
  const horizontal = context.orientation.value === 'horizontal'
  if (event.key === (horizontal ? 'ArrowRight' : 'ArrowDown')) {
    event.preventDefault()
    context.move(id, 1)
  } else if (event.key === (horizontal ? 'ArrowLeft' : 'ArrowUp')) {
    event.preventDefault()
    context.move(id, -1)
  }
}
</script>

<template>
  <Primitive
    ref="primitiveRef"
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    :type="asChild ? undefined : 'button'"
    :id="id"
    :disabled="!asChild && isDisabled ? true : undefined"
    role="radio"
    data-vt-part="radio"
    :aria-checked="isChecked"
    :aria-disabled="isDisabled || undefined"
    :data-state="isChecked ? 'checked' : 'unchecked'"
    :data-disabled="isDisabled ? '' : undefined"
    :tabindex="tabIndex"
    @click="handleClick"
    @keydown="handleKeyDown"
  >
    <slot :checked="isChecked" :disabled="isDisabled" />
  </Primitive>
</template>
