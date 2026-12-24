<script setup lang="ts">
/**
 * VtListItemSubtitle —— 列表项副标题（对齐 Vuetify VListItemSubtitle）。
 * 默认主题行为：$list-item-subtitle-opacity: 1，颜色用 on-surface 70%。
 */
defineOptions({ name: 'VtListItemSubtitle', inheritAttrs: false })

withDefaults(defineProps<{ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component
    :is="tag"
    v-bind="$attrs"
    class="vt-list-item-subtitle"
    data-vt-part="list-item-subtitle"
  >
    <slot />
  </component>
</template>
