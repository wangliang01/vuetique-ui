<script setup lang="ts">
/**
 * VtCardText —— 卡片正文区（对齐 Vuetify VCardText）。
 * 默认内边距 24px（管理后台模板 $card-text-padding），连续两个正文区之间自动去掉上边距。
 * opacity 写入 --vt-card-text-opacity，默认 1。
 */
import { computed, type CSSProperties } from 'vue'

defineOptions({ name: 'VtCardText', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    opacity?: number | string
    tag?: string
  }>(),
  { tag: 'div' }
)

const style = computed<CSSProperties | undefined>(() =>
  props.opacity == null ? undefined : { '--vt-card-text-opacity': props.opacity }
)
</script>

<template>
  <component :is="tag" v-bind="$attrs" class="vt-card-text" data-vt-part="card-text" :style="style">
    <slot />
  </component>
</template>
