<script setup lang="ts">
/**
 * VtCardActions —— 卡片底部操作区（对齐 Vuetify VCardActions）。
 * 横向 flex 排列；内边距对齐 默认主题的 0 12px 12px。
 */
defineOptions({ name: 'VtCardActions', inheritAttrs: false })

withDefaults(defineProps<{ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" v-bind="$attrs" class="vt-card-actions" data-vt-part="card-actions">
    <slot />
  </component>
</template>
