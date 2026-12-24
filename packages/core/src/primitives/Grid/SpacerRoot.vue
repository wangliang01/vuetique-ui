<script setup lang="ts">
/**
 * SpacerRoot —— 无头弹性占位（0 行视觉 CSS）
 *
 * 输出 data-vt-part="spacer"，由默认皮肤 grid.css 设置 flex-grow: 1。
 */
import Primitive from '../../internal/Primitive.vue'

defineOptions({ name: 'SpacerRoot', inheritAttrs: false })

withDefaults(
  defineProps<{
    /** 渲染的标签名，默认 div */
    as?: string
  }>(),
  { as: 'div' }
)
</script>

<template>
  <Primitive v-bind="$attrs" :as="as" data-vt-part="spacer">
    <slot />
  </Primitive>
</template>
