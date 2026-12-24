<script setup lang="ts">
/**
 * VtLabel —— 对齐 Vuetify 3.6 VLabel：<label class="v-label"> + text 属性 / 默认插槽，
 * 传入 onClick 时加可点击标记。class / style / for / id 等原生属性直接透传到 <label>。
 * 供模板 App* 包装的外置 label（:text="label" :for="elementId"）与自定义表单使用。
 */
defineOptions({ name: 'VtLabel' })

const props = withDefaults(
  defineProps<{
    /** 标签文字；默认插槽优先 */
    text?: string
    /** 传入即视为可点击（Vuetify 用同名 prop 判定 v-label--clickable） */
    onClick?: (event: MouseEvent) => void
  }>(),
  { text: undefined, onClick: undefined }
)
</script>

<template>
  <label
    class="vt-label"
    :class="{ 'vt-label--clickable': Boolean(props.onClick) }"
    @click="props.onClick"
  >
    <slot>{{ text }}</slot>
  </label>
</template>
