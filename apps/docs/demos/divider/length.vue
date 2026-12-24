<script setup lang="ts">
import { VtDivider } from '@vuetique/ui'

const lengths = [
  { label: 'length="50%"', length: '50%' },
  { label: ':length="160"（160px）', length: 160 },
  { label: 'length="12rem"', length: '12rem' }
]
</script>

<template>
  <div class="stack">
    <div v-for="item in lengths" :key="item.label" class="row">
      <span class="caption">{{ item.label }}</span>
      <VtDivider :length="item.length" />
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 420px;
}
.row {
  display: grid;
  gap: 8px;
}
.caption {
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
