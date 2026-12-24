<script setup lang="ts">
/**
 * VtContainer —— 默认皮肤的布局容器（无头 ContainerRoot + .vt-container 类名）。
 *
 * props 与 Vuetify VContainer 对齐：fluid、tag。
 * 最大宽度：md 900 / lg 1200 / xl 1440 / xxl 1440（Vuetify 默认值，xl / xxl 按 默认主题覆盖），fluid 时取消上限。
 */
import { ContainerRoot } from '@vuetique/core'

defineOptions({ name: 'VtContainer', inheritAttrs: false })

withDefaults(
  defineProps<{
    fluid?: boolean
    tag?: string
  }>(),
  { fluid: false, tag: 'div' }
)
</script>

<template>
  <ContainerRoot v-bind="$attrs" :as="tag" :fluid="fluid" class="vt-container">
    <slot />
  </ContainerRoot>
</template>
