<script setup>
import { VtAvatar, VtImg, VtTooltip } from '@vuetique/ui'
import { useData } from 'vitepress'

const { isDark } = useData()
import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'
import avatar5 from '@images/avatars/avatar-5.png'
import avatar6 from '@images/avatars/avatar-6.png'
</script>

<template>
  <div class="v-avatar-group demo-avatar-group">
    <VtAvatar :size="40">
      <VtImg :src="avatar1" />
      <VtTooltip activator="parent" location="top"> John Doe </VtTooltip>
    </VtAvatar>

    <VtAvatar :size="40">
      <VtImg :src="avatar2" />
      <VtTooltip activator="parent" location="top"> Jennie Obrien </VtTooltip>
    </VtAvatar>

    <VtAvatar :size="40">
      <VtImg :src="avatar3" />
      <VtTooltip activator="parent" location="top"> Peter Harper </VtTooltip>
    </VtAvatar>

    <VtAvatar :size="40">
      <VtImg :src="avatar4" />
      <VtTooltip activator="parent" location="top"> Vivian Padilla </VtTooltip>
    </VtAvatar>

    <VtAvatar :size="40">
      <VtImg :src="avatar5" />
      <VtTooltip activator="parent" location="top"> Scott Wells </VtTooltip>
    </VtAvatar>

    <VtAvatar :size="40">
      <VtImg :src="avatar6" />
      <VtTooltip activator="parent" location="top"> Angel Bishop </VtTooltip>
    </VtAvatar>

    <VtAvatar :size="40" :color="isDark ? '#373b50' : '#eeedf0'"> +3 </VtAvatar>
  </div>
</template>

<style scoped>
.demo-avatar-group {
  &.v-avatar-group {
    :deep(.vt-avatar) {
      border: 2px solid var(--vt-color-surface);

      &:last-child {
        border: none;
      }
    }
  }
}
</style>
