<script setup lang="ts">
import { VtTextField } from '@vuetique/ui'
</script>

<template>
  <div class="grid">
    <div class="cell">
      <code>disabled</code>
      <VtTextField disabled default-value="liang@example.com" aria-label="禁用输入框" />
    </div>
    <div class="cell">
      <code>readonly</code>
      <VtTextField readonly default-value="ID-2026-001" aria-label="只读输入框" />
    </div>
    <div class="cell">
      <code>error</code>
      <VtTextField error default-value="not-an-email" aria-label="校验失败的输入框" />
    </div>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  width: 100%;
  max-width: 640px;
}
.cell {
  display: grid;
  gap: 6px;
}
.cell code {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
