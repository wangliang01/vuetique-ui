<script setup lang="ts">
/**
 * VtToolbarTitle —— 工具栏标题（对齐 Vuetify VToolbarTitle 的常用子集）。
 *
 * 默认 div，可用 tag 换成 h1 / h2 等；text 属性或 #text 插槽提供文本，
 * 默认插槽追加在文本之后。文本放在 __placeholder 中做单行省略。
 * 样式见 styles/layout.css。
 */
import { computed, useSlots } from 'vue'

defineOptions({ name: 'VtToolbarTitle', inheritAttrs: false })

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
  <component :is="props.tag" class="vt-toolbar-title" data-vt-part="toolbar-title" v-bind="$attrs">
    <div v-if="hasText" class="vt-toolbar-title__placeholder">
      <slot name="text">{{ props.text }}</slot>
      <slot />
    </div>
  </component>
</template>
