<script setup lang="ts">
import { VtCheckbox } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <VtCheckbox density="default" :model-value="true" label="Default 密度" />
    <VtCheckbox
      density="comfortable"
      :model-value="true"
      label="Comfortable 密度"
      color="success"
    />
    <VtCheckbox density="compact" :model-value="true" label="Compact 密度" color="danger" />
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 10px;
  justify-items: start;
}
</style>
