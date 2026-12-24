<script setup lang="ts">
import { VtCol, VtRow } from '@vuetique/ui'

const items = ['A', 'B', 'C', 'D', 'E', 'F']
</script>

<template>
  <div class="stack">
    <VtRow>
      <VtCol v-for="item in items" :key="item" cols="12" sm="6" md="4" lg="3" xl="2">
        <div class="cell">
          <strong>{{ item }}</strong>
          <span>cols=12 · sm=6 · md=4 · lg=3 · xl=2</span>
        </div>
      </VtCol>
    </VtRow>
    <VtRow>
      <VtCol cols="12" sm>
        <div class="cell">cols="12" sm（≥600px 等宽）</div>
      </VtCol>
      <VtCol cols="12" sm>
        <div class="cell">cols="12" sm（≥600px 等宽）</div>
      </VtCol>
      <VtCol cols="12" sm>
        <div class="cell">cols="12" sm（≥600px 等宽）</div>
      </VtCol>
    </VtRow>
    <span class="hint">
      断点：sm ≥ 600px · md ≥ 960px · lg ≥ 1280px · xl ≥ 1920px；拖动浏览器宽度观察列宽变化
    </span>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 52px;
  padding: 8px 10px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-primary-soft);
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-sm);
  text-align: center;
}
.cell span {
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-xs);
}
.hint {
  padding: 0 12px;
  color: var(--vp-c-text-3);
  font-size: 13px;
}
</style>
