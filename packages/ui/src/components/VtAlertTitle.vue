<script setup lang="ts">
/**
 * VtAlertTitle —— 提示框标题（对齐 Vuetify VAlertTitle）。
 * 放在 VtAlert 内时由 title 属性或 title 插槽自动渲染，也可在默认插槽里手动使用；
 * 默认 div，可用 tag 换成 h2 / h3 等标题标签。
 */
defineOptions({ name: 'VtAlertTitle', inheritAttrs: false })

withDefaults(defineProps<{ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" v-bind="$attrs" class="vt-alert-title" data-vt-part="alert-title">
    <slot />
  </component>
</template>
