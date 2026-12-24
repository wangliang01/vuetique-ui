<script setup lang="ts">
import { VtDivider } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <div class="row">
      <span class="caption">水平：默认从头开始</span>
      <VtDivider />
      <span class="caption">水平：inset 左侧缩进 72px</span>
      <VtDivider inset />
    </div>

    <div class="row">
      <span class="caption">垂直：默认撑满</span>
      <div class="vertical">
        <span>左</span>
        <VtDivider vertical />
        <span>中</span>
        <VtDivider vertical />
        <span>右</span>
      </div>
      <span class="caption">垂直：inset 上下各留 8px</span>
      <div class="vertical">
        <span>左</span>
        <VtDivider vertical inset />
        <span>中</span>
        <VtDivider vertical inset />
        <span>右</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 20px;
  width: 100%;
  max-width: 460px;
}
.row {
  display: grid;
  gap: 8px;
}
.caption {
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
.vertical {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 44px;
  padding: 0 14px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-sm);
}
</style>
