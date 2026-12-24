<script setup lang="ts">
import { ref } from 'vue'
import { VtChip } from '@vuetique/ui'

const clicks = ref(0)
</script>

<template>
  <div class="stack">
    <div class="row">
      <span class="label">可点击</span>
      <VtChip color="primary" @click="clicks++">点我（{{ clicks }}）</VtChip>
      <VtChip @click="clicks++">默认 tonal 可点击</VtChip>
    </div>

    <div class="row">
      <span class="label">禁用</span>
      <VtChip disabled>Disabled</VtChip>
      <VtChip color="primary" disabled closable @click="clicks++">Disabled + closable</VtChip>
    </div>

    <div class="row">
      <span class="label">胶囊（label=false）</span>
      <VtChip :label="false">Default</VtChip>
      <VtChip :label="false" color="primary">Primary</VtChip>
      <VtChip :label="false" color="success" size="small">Small</VtChip>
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
  width: 140px;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
