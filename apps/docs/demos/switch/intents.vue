<script setup lang="ts">
import { VtSwitch } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <div class="cell">
      <VtSwitch color="primary" :model-value="true" label="primary" />
    </div>
    <div class="cell">
      <VtSwitch color="success" :model-value="true" label="success" />
    </div>
    <div class="cell">
      <VtSwitch color="danger" :model-value="true" label="danger" />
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
