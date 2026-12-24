<script setup lang="ts">
/**
 * VtSpacer —— 默认皮肤的弹性占位（无头 SpacerRoot + .vt-spacer 类名）。
 *
 * 在 flex 容器中撑开剩余空间；props 与 Vuetify VSpacer 对齐（tag）。
 */
import { SpacerRoot } from '@vuetique/core'

defineOptions({ name: 'VtSpacer', inheritAttrs: false })

withDefaults(
  defineProps<{
    tag?: string
  }>(),
  { tag: 'div' }
)
</script>

<template>
  <SpacerRoot v-bind="$attrs" :as="tag" class="vt-spacer">
    <slot />
  </SpacerRoot>
</template>
