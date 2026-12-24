<script setup lang="ts">
/**
 * RadioGroupIndicator —— 只在所属 radio 选中时渲染内容的无头指示器（装饰，aria-hidden）。
 */
import { computed } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useRadioGroupItemContext } from './context'

defineOptions({ name: 'RadioGroupIndicator', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 强制渲染（即使未选中），由皮肤自己按 data-state 控制显隐 */
    forceMount?: boolean
    asChild?: boolean
    as?: string
  }>(),
  { forceMount: false, asChild: false, as: 'span' }
)

const { checked } = useRadioGroupItemContext()

const visible = computed(() => props.forceMount || checked.value)
</script>

<template>
  <Primitive
    v-if="visible"
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    data-vt-part="radio-indicator"
    :data-state="checked ? 'checked' : 'unchecked'"
    aria-hidden="true"
  >
    <slot :checked="checked" />
  </Primitive>
</template>
