<script setup lang="ts">
import { VtSwitch } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <div class="cell">
      <VtSwitch density="compact" :model-value="true" label="compact" />
    </div>
    <div class="cell">
      <VtSwitch density="default" :model-value="true" label="default" />
    </div>
    <div class="cell">
      <VtSwitch density="comfortable" :model-value="true" label="comfortable" />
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
