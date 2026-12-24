<script setup lang="ts">
import { VtCheckbox } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <VtCheckbox disabled label="禁用 · 未选中" />
    <VtCheckbox disabled :model-value="true" label="禁用 · 已选中" />
    <VtCheckbox disabled indeterminate label="禁用 · 半选" />
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 10px;
  justify-items: start;
}
</style>
