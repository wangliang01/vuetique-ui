<script setup lang="ts">
/**
 * ContainerRoot —— 无头布局容器（0 行视觉 CSS）
 *
 * 输出 data-vt-part="container"；fluid 输出存在即生效的 data-fluid。
 * 最大宽度断点、内边距与居中由默认皮肤 grid.css 负责。
 */
import Primitive from '../../internal/Primitive.vue'

defineOptions({ name: 'ContainerRoot', inheritAttrs: false })

withDefaults(
  defineProps<{
    /** 流式容器：取消各断点的最大宽度限制 */
    fluid?: boolean
    /** 渲染的标签名，默认 div */
    as?: string
  }>(),
  { fluid: false, as: 'div' }
)
</script>

<template>
  <Primitive v-bind="$attrs" :as="as" data-vt-part="container" :data-fluid="fluid ? '' : undefined">
    <slot />
  </Primitive>
</template>
