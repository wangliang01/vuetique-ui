<script setup lang="ts">
/**
 * VtAppBarTitle —— 顶栏标题（对齐 Vuetify VAppBarTitle）。
 *
 * Vuetify 的 VAppBarTitle 是附加了 v-app-bar-title 类的 VToolbarTitle；
 * 这里保留工具栏标题样式（.vt-toolbar-title）并输出独立的 app-bar-title 部件钩子。
 * 样式见 styles/layout.css。
 */
import { computed, useSlots } from 'vue'

defineOptions({ name: 'VtAppBarTitle', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 标题文本（#text 插槽优先） */
    text?: string | number
    /** 根元素标签，默认 div */
    tag?: string
  }>(),
  { tag: 'div' }
)

const slots = useSlots()

const hasText = computed(
  () =>
    Boolean(slots.text || slots.default) ||
    (props.text !== undefined && props.text !== null && props.text !== '')
)
</script>

<template>
  <component
    :is="props.tag"
    class="vt-app-bar-title vt-toolbar-title"
    data-vt-part="app-bar-title"
    v-bind="$attrs"
  >
    <div v-if="hasText" class="vt-toolbar-title__placeholder">
      <slot name="text">{{ props.text }}</slot>
      <slot />
    </div>
  </component>
</template>
