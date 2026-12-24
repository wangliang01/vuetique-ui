<script setup lang="ts">
import { VtBtn, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtTooltip text="悬浮查看提示">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">悬停我</VtBtn>
      </template>
    </VtTooltip>

    <VtBtn variant="outlined">
      用 activator="parent"
      <VtTooltip activator="parent" text="绑定到父级按钮" />
    </VtBtn>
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
