<script setup lang="ts">
import { VtChip } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <div class="row">
      <span class="label">语义色（tonal）</span>
      <VtChip color="primary">Primary</VtChip>
      <VtChip color="secondary">Secondary</VtChip>
      <VtChip color="success">Success</VtChip>
      <VtChip color="info">Info</VtChip>
      <VtChip color="warning">Warning</VtChip>
      <VtChip color="error">Error</VtChip>
    </div>

    <div class="row">
      <span class="label">自定义颜色</span>
      <VtChip color="#3B5998">#3B5998 tonal</VtChip>
      <VtChip color="#3B5998" variant="elevated">#3B5998 elevated</VtChip>
      <VtChip color="#fafafa" variant="flat">#fafafa flat</VtChip>
      <VtChip color="hsl(210, 90%, 50%)" variant="outlined">hsl outlined</VtChip>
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
.label {
  width: 112px;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
