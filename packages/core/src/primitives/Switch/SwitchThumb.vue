<script setup lang="ts">
/**
 * SwitchThumb —— 开关滑块的无头骨架。
 * 从 SwitchRoot 的上下文里取状态并「复印」到自己身上（data-state / data-disabled），
 * 所以滑块样式不需要依赖 DOM 层级（.root[data-state] .thumb），放哪都成立。
 */
import Primitive from '../../internal/Primitive.vue'
import { useSwitchContext } from './context'

defineOptions({ name: 'SwitchThumb', inheritAttrs: false })

withDefaults(
  defineProps<{
    asChild?: boolean
    as?: string
  }>(),
  { asChild: false, as: 'span' }
)

const { checked, disabled } = useSwitchContext()
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    data-vt-part="switch-thumb"
    :data-state="checked ? 'checked' : 'unchecked'"
    :data-disabled="disabled ? '' : undefined"
  >
    <slot />
  </Primitive>
</template>
