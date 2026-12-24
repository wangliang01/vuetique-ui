<script setup lang="ts">
import { VtChip, VtIcon } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <div class="row">
      <VtChip prepend-icon="tabler-user">Account</VtChip>
      <VtChip color="primary" prepend-icon="tabler-star">Premium</VtChip>
      <VtChip color="secondary" prepend-icon="tabler-cake">1 Year</VtChip>
      <VtChip color="success" prepend-icon="tabler-bell">Notification</VtChip>
      <VtChip color="info" prepend-icon="tabler-messages">Message</VtChip>
      <VtChip color="warning" prepend-icon="tabler-alert-triangle">Warning</VtChip>
      <VtChip color="error" prepend-icon="tabler-alert-circle">Error</VtChip>
    </div>

    <div class="row">
      <VtChip color="primary" prepend-icon="tabler-tag" append-icon="tabler-chevron-down">
        append-icon
      </VtChip>
      <VtChip color="info">
        <template #prepend>
          <VtIcon icon="tabler-messages" />
        </template>
        插槽替换前置图标
      </VtChip>
      <VtChip color="success" append-icon="tabler-check">已发布</VtChip>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 14px;
  width: 100%;
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
</style>
