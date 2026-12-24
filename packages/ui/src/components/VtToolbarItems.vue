<script setup lang="ts">
/**
 * VtToolbarItems —— 工具栏操作区（对齐 Vuetify VToolbarItems 的容器子集）。
 *
 * 纯容器：横向 flex、拉伸到工具栏内容高度。Vuetify 会通过 defaults 把内部按钮
 * 改成 text 变体 / height: inherit；默认皮肤不提供 defaults 注入，按钮样式由
 * 使用方自行指定。样式见 styles/layout.css。
 */
defineOptions({ name: 'VtToolbarItems', inheritAttrs: false })
</script>

<template>
  <div class="vt-toolbar-items" data-vt-part="toolbar-items" v-bind="$attrs">
    <slot />
  </div>
</template>
