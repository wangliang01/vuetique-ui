<script setup lang="ts">
import { VtAvatar, VtBtn, VtIcon, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtBtn variant="tonal">
      <VtIcon icon="tabler-trash" size="20" />
      <VtTooltip activator="parent" location="top">删除</VtTooltip>
    </VtBtn>

    <VtBtn variant="outlined">
      <VtIcon icon="tabler-settings" size="20" />
      <VtTooltip activator="parent" location="bottom">设置</VtTooltip>
    </VtBtn>

    <VtAvatar color="primary" variant="tonal" size="38">
      JD
      <VtTooltip activator="parent" location="top">John Doe</VtTooltip>
    </VtAvatar>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}
</style>
