<script setup lang="ts">
import { VtToolbar, VtToolbarItems, VtToolbarTitle } from '@vuetique/ui'
</script>

<template>
  <div class="demo-stack">
    <VtToolbar color="primary" :elevation="2" title="主工具栏">
      <template #append>
        <VtToolbarItems>
          <button type="button" class="demo-btn demo-btn--on-color">新建</button>
          <button type="button" class="demo-btn demo-btn--on-color">导出</button>
        </VtToolbarItems>
      </template>
    </VtToolbar>

    <VtToolbar flat border density="comfortable">
      <template #prepend>
        <button type="button" class="demo-btn">筛选</button>
      </template>
      <VtToolbarTitle>列表工具栏</VtToolbarTitle>
      <template #append>
        <VtToolbarItems>
          <button type="button" class="demo-btn">刷新</button>
        </VtToolbarItems>
      </template>
    </VtToolbar>

    <VtToolbar color="#0f766e" density="compact" :elevation="4">
      <VtToolbarTitle>自定义颜色</VtToolbarTitle>
      <template #append>
        <VtToolbarItems>
          <button type="button" class="demo-btn demo-btn--on-color">保存</button>
        </VtToolbarItems>
      </template>
    </VtToolbar>
  </div>
</template>

<style scoped>
.demo-stack {
  display: grid;
  gap: 16px;
  width: 100%;
}

.demo-btn {
  display: inline-flex;
  align-items: center;
  height: 32px;
  margin-inline: 4px;
  padding: 0 12px;
  color: var(--vt-color-text);
  font: inherit;
  font-size: var(--vt-typography-body-2-size);
  background: transparent;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  cursor: pointer;
}

.demo-btn--on-color {
  color: inherit;
  border-color: currentColor;
}
</style>
