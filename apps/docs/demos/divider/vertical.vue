<script setup lang="ts">
import { VtDivider } from '@vuetique/ui'
</script>

<template>
  <div class="stats">
    <div class="stat">
      <strong>243</strong>
      <span>VDivider 用法</span>
    </div>
    <VtDivider vertical />
    <div class="stat">
      <strong>89</strong>
      <span>Vuetify 标签</span>
    </div>
    <VtDivider vertical />
    <div class="stat">
      <strong>113</strong>
      <span>路由页面</span>
    </div>
    <VtDivider vertical />
    <div class="stat">
      <strong>95%</strong>
      <span>视觉还原目标</span>
    </div>
  </div>
</template>

<style scoped>
.stats {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 16px 20px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
}
.stat {
  display: grid;
  gap: 2px;
  min-width: 84px;
}
.stat strong {
  color: var(--vt-color-text);
  font-size: var(--vt-typography-h5-size);
  font-weight: var(--vt-typography-h5-weight);
  line-height: var(--vt-typography-h5-line-height);
}
.stat span {
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
