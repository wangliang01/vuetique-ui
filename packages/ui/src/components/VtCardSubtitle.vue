<script setup lang="ts">
/**
 * VtCardSubtitle —— 卡片副标题（对齐 Vuetify VCardSubtitle）。
 * opacity 写入 --vt-card-subtitle-opacity，默认 1（管理后台模板 $card-subtitle-opacity: 1）。
 */
import { computed, type CSSProperties } from 'vue'

defineOptions({ name: 'VtCardSubtitle', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    opacity?: number | string
    tag?: string
  }>(),
  { tag: 'div' }
)

const style = computed<CSSProperties | undefined>(() =>
  props.opacity == null ? undefined : { '--vt-card-subtitle-opacity': props.opacity }
)
</script>

<template>
  <component
    :is="tag"
    v-bind="$attrs"
    class="vt-card-subtitle"
    data-vt-part="card-subtitle"
    :style="style"
  >
    <slot />
  </component>
</template>
