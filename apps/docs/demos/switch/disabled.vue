<script setup lang="ts">
import { VtSwitch } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <div class="cell">
      <VtSwitch :model-value="true" disabled label="禁用 · 开启" />
    </div>
    <div class="cell">
      <VtSwitch :model-value="false" disabled label="禁用 · 关闭" />
    </div>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 24px;
}
.cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
