<script setup lang="ts">
/**
 * VtListSubheader —— 列表分组标题（对齐 Vuetify VListSubheader）。
 * 文字用 __text 包裹；inset 与列表项文本对齐（56px，含 22px 图标 + 间距），
 * sticky 在滚动容器内吸顶。
 */
defineOptions({ name: 'VtListSubheader', inheritAttrs: false })

withDefaults(
  defineProps<{
    title?: string | number
    /** 与列表项文本对齐（左侧 56px） */
    inset?: boolean
    /** 滚动时吸顶 */
    sticky?: boolean
    /** 语义色名（如 primary），由 list.css 映射 */
    color?: string
    tag?: string
  }>(),
  {
    title: undefined,
    inset: false,
    sticky: false,
    color: undefined,
    tag: 'div'
  }
)
</script>

<template>
  <component
    :is="tag"
    v-bind="$attrs"
    class="vt-list-subheader"
    data-vt-part="list-subheader"
    :data-inset="inset ? '' : undefined"
    :data-sticky="sticky ? '' : undefined"
    :data-color="color"
  >
    <div class="vt-list-subheader__text">
      <slot>{{ title }}</slot>
    </div>
  </component>
</template>
