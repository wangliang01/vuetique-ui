<script setup lang="ts">
import { VtCol, VtContainer, VtRow } from '@vuetique/ui'
</script>

<template>
  <VtContainer class="demo-container">
    <VtRow>
      <VtCol cols="12" md="6">
        <div class="cell">cols="12" md="6"</div>
      </VtCol>
      <VtCol cols="12" md="6">
        <div class="cell">cols="12" md="6"</div>
      </VtCol>
      <VtCol cols="12" md="4">
        <div class="cell">cols="12" md="4"</div>
      </VtCol>
      <VtCol cols="12" md="4">
        <div class="cell">cols="12" md="4"</div>
      </VtCol>
      <VtCol cols="12" md="4">
        <div class="cell">cols="12" md="4"</div>
      </VtCol>
    </VtRow>
  </VtContainer>
</template>

<style scoped>
.demo-container {
  border: 1px dashed var(--vt-color-border);
  border-radius: var(--vt-radius-md);
}
.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 8px 10px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-primary-soft);
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-sm);
  font-weight: var(--vt-font-weight-medium);
  text-align: center;
}
</style>
