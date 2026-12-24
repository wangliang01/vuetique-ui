<script setup lang="ts">
import { VtDivider } from '@vuetique/ui'

const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const
</script>

<template>
  <div class="stack">
    <div v-for="color in colors" :key="color" class="row">
      <span class="caption" :style="{ color: `var(--vt-color-${color})` }">{{ color }}</span>
      <VtDivider :color="color" :thickness="2" />
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 14px;
  width: 100%;
  max-width: 420px;
}
.row {
  display: grid;
  gap: 8px;
}
.caption {
  font-size: var(--vt-font-size-sm);
  font-weight: var(--vt-font-weight-medium);
}
</style>
