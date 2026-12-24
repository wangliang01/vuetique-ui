<script setup lang="ts">
import { VtBadge, VtIcon } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtBadge content="5">
      <button type="button" class="anchor">通知</button>
    </VtBadge>

    <VtBadge content="NEW" color="info">
      <button type="button" class="anchor">更新</button>
    </VtBadge>

    <VtBadge :content="0" color="secondary">
      <button type="button" class="anchor">待处理</button>
    </VtBadge>

    <VtBadge dot color="success">
      <span class="avatar">
        <VtIcon icon="tabler-bell" size="20" />
      </span>
    </VtBadge>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 28px;
  padding: 12px 8px;
}
.anchor {
  padding: 8px 16px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
  color: var(--vt-color-text);
  font: inherit;
  font-size: var(--vt-font-size-md);
  cursor: pointer;
}
.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: var(--vt-radius-full);
  background: var(--vt-color-primary-soft);
  color: var(--vt-color-primary);
}
</style>
