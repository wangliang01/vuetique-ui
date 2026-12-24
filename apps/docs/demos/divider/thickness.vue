<script setup lang="ts">
import { VtDivider } from '@vuetique/ui'

const widths = [
  { label: '默认 thin（1px）', thickness: undefined },
  { label: 'thickness="2"', thickness: 2 },
  { label: 'thickness="4"', thickness: 4 },
  { label: 'thickness="6"', thickness: 6 }
]
</script>

<template>
  <div class="stack">
    <div v-for="item in widths" :key="item.label" class="row">
      <span class="caption">{{ item.label }}</span>
      <VtDivider :thickness="item.thickness" />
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
