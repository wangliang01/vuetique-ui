<script setup lang="ts">
import { VtChip, type ChipVariant } from '@vuetique/ui'

const variants: ChipVariant[] = ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain']
</script>

<template>
  <div class="stack">
    <div v-for="variant in variants" :key="variant" class="row">
      <span class="label">{{ variant }}</span>
      <VtChip :variant="variant">Default</VtChip>
      <VtChip :variant="variant" color="primary">Primary</VtChip>
      <VtChip :variant="variant" color="success">Success</VtChip>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  width: 100%;
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.label {
  width: 76px;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
