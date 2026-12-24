<script setup lang="ts">
/**
 * VtCardTitle —— 卡片标题（对齐 Vuetify VCardTitle）。
 * 直接放在 VtCard 里是独立标题（上下左右内边距 8px 16px）；
 * 放在 VtCardItem 里时去掉内边距（由 VtCardItem 统一管理 24px 卡片内边距）。
 */
defineOptions({ name: 'VtCardTitle', inheritAttrs: false })

withDefaults(defineProps<{ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" v-bind="$attrs" class="vt-card-title" data-vt-part="card-title">
    <slot />
  </component>
</template>
