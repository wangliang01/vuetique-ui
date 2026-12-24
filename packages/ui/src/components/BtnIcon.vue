<script lang="ts">
/**
 * BtnIcon —— VtBtn 内部图标（Iconify 字符串，如 "tabler-plus"）。
 *
 * 内置的是 管理后台模板 VBtn 用到的 tabler 子集（见 ./tabler-icons.ts），保证离线渲染；
 * 其他图标由 Iconify 在线 API 兜底，消费方也可自行 addCollection() 注册。
 */
import { addCollection } from '@iconify/vue'
import { tablerIcons } from './tabler-icons'

addCollection(tablerIcons)
</script>

<script setup lang="ts">
import { Icon } from '@iconify/vue'

defineProps<{ icon: string }>()
</script>

<template>
  <Icon :icon="icon" class="vt-btn__icon" aria-hidden="true" :ssr="true" />
</template>
