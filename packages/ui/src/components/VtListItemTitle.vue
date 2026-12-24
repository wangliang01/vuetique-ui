<script setup lang="ts">
/**
 * VtListItemTitle —— 列表项标题（对齐 Vuetify VListItemTitle）。
 * 放在 VtListItem 里由 content 区排版；也可独立用于自定义列表项结构。
 */
defineOptions({ name: 'VtListItemTitle', inheritAttrs: false })

withDefaults(defineProps<{ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" v-bind="$attrs" class="vt-list-item-title" data-vt-part="list-item-title">
    <slot />
  </component>
</template>
