<script setup lang="ts">
/**
 * CheckboxIndicator —— 只在选中 / 半选态渲染内容的无头指示器。
 * 指示器是装饰（aria-hidden），内容交给皮肤（勾 / 横线）。
 */
import { computed } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useCheckboxContext } from './context'

defineOptions({ name: 'CheckboxIndicator', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 强制渲染（即使未选中），由皮肤自己按 data-state 控制显隐 */
    forceMount?: boolean
    asChild?: boolean
    as?: string
  }>(),
  { forceMount: false, asChild: false, as: 'span' }
)

const { checked } = useCheckboxContext()

const visible = computed(() => props.forceMount || checked.value !== false)
const state = computed(() =>
  checked.value === 'indeterminate' ? 'indeterminate' : checked.value ? 'checked' : 'unchecked'
)
</script>

<template>
  <Primitive
    v-if="visible"
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    data-vt-part="checkbox-indicator"
    :data-state="state"
    aria-hidden="true"
  >
    <slot :state="state" :checked="checked" />
  </Primitive>
</template>
