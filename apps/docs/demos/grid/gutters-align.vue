<script setup lang="ts">
import { VtCol, VtRow } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <div class="group">
      <span class="label">no-gutters：列之间无 24px 间距</span>
      <VtRow no-gutters>
        <VtCol cols="6">
          <div class="cell flat">cols="6"</div>
        </VtCol>
        <VtCol cols="6">
          <div class="cell flat">cols="6"</div>
        </VtCol>
      </VtRow>
    </div>

    <div class="group">
      <span class="label">dense：gutter 缩小为 8px</span>
      <VtRow dense>
        <VtCol cols="4">
          <div class="cell">cols="4"</div>
        </VtCol>
        <VtCol cols="4">
          <div class="cell">cols="4"</div>
        </VtCol>
        <VtCol cols="4">
          <div class="cell">cols="4"</div>
        </VtCol>
      </VtRow>
    </div>

    <div class="group">
      <span class="label">align="center" justify="space-between"</span>
      <VtRow align="center" justify="space-between" class="align-row">
        <VtCol cols="5" sm="3">
          <div class="cell short">cols="5" sm="3"</div>
        </VtCol>
        <VtCol cols="auto">
          <div class="cell tall">cols="auto"</div>
        </VtCol>
      </VtRow>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.label {
  padding: 0 12px;
  color: var(--vp-c-text-3);
  font-size: 12px;
}
.align-row {
  min-height: 120px;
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
.cell.flat {
  margin: 0;
  border-radius: 0;
}
.cell.short {
  min-height: 52px;
}
.cell.tall {
  min-height: 92px;
  background: var(--vt-color-success-soft);
}
</style>
