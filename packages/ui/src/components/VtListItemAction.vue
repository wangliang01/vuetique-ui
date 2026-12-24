<script setup lang="ts">
/**
 * VtListItemAction —— 列表项操作区（对齐 Vuetify VListItemAction）。
 * 放在 VtListItem 的 prepend / append 插槽里，用来包复选框、开关、按钮等控件；
 * start / end 只标记预期的放置位置，实际位置由所在插槽决定。
 */
defineOptions({ name: 'VtListItemAction', inheritAttrs: false })

withDefaults(defineProps<{ start?: boolean; end?: boolean; tag?: string }>(), {
  start: false,
  end: false,
  tag: 'div'
})
</script>

<template>
  <component
    :is="tag"
    v-bind="$attrs"
    class="vt-list-item-action"
    data-vt-part="list-item-action"
    :data-start="start ? '' : undefined"
    :data-end="end ? '' : undefined"
  >
    <slot />
  </component>
</template>
