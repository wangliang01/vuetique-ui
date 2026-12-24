<script setup lang="ts">
import { VtCol, VtContainer, VtRow, VtSpacer } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <div class="toolbar">
      <span class="brand">Vuetique</span>
      <span class="crumb">布局示例</span>
      <VtSpacer />
      <span class="pill">右侧操作</span>
    </div>

    <VtContainer class="frame">
      <VtRow>
        <VtCol cols="12" md="8">
          <div class="cell">默认容器：md 900 / lg 1200 / xl 1800</div>
        </VtCol>
        <VtCol cols="12" md="4">
          <div class="cell">VtCol</div>
        </VtCol>
      </VtRow>
    </VtContainer>

    <VtContainer fluid class="frame fluid">
      <div class="cell">fluid：取消最大宽度限制</div>
    </VtContainer>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}
.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
}
.brand {
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-md);
  font-weight: var(--vt-font-weight-semibold);
}
.crumb {
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
.pill {
  padding: 4px 10px;
  border-radius: var(--vt-radius-full);
  background: var(--vt-color-primary-soft);
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-xs);
}
.frame {
  border: 1px dashed var(--vt-color-border);
  border-radius: var(--vt-radius-md);
}
.frame.fluid {
  padding-block: 4px;
  border-style: dotted;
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
