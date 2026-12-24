<script setup lang="ts">
import { VtCol, VtRow } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <VtRow>
      <VtCol cols="6" offset="2">
        <div class="cell">cols="6" offset="2"</div>
      </VtCol>
      <VtCol cols="4">
        <div class="cell">cols="4"</div>
      </VtCol>
    </VtRow>

    <VtRow>
      <VtCol cols="12" sm="4" offset-sm="4">
        <div class="cell">cols="12" sm="4" offset-sm="4"</div>
      </VtCol>
      <VtCol cols="12" sm="4">
        <div class="cell">cols="12" sm="4"</div>
      </VtCol>
    </VtRow>

    <VtRow class="tall">
      <VtCol cols="6" order="2" order-md="1">
        <div class="cell">order：2 → md 1</div>
      </VtCol>
      <VtCol cols="6" order="1" order-md="2" align-self="center">
        <div class="cell compact">order：1 → md 2，align-self="center"</div>
      </VtCol>
    </VtRow>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.tall {
  min-height: 132px;
}
.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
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
.cell.compact {
  min-height: 64px;
  background: var(--vt-color-info-soft);
}
</style>
