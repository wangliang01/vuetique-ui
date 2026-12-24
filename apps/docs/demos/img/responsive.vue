<script setup lang="ts">
import { VtResponsive } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <VtResponsive :aspect-ratio="2" class="banner">
      <div class="banner-inner">
        <strong>aspect-ratio="2"</strong>
        <span>sizer 用 50% 的 padding-bottom 撑起内容层</span>
      </div>
    </VtResponsive>

    <div class="inline-row">
      <VtResponsive inline :aspect-ratio="1" :width="120" class="chip">
        <span>inline</span>
      </VtResponsive>
      <VtResponsive inline :aspect-ratio="1" :width="88" class="chip subtle">
        <span>1:1</span>
      </VtResponsive>
      <p class="note">inline 容器按内容宽度排列，宽度与比例决定高度。</p>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}
.banner {
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-primary-soft);
}
.banner-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 100%;
  text-align: center;
}
.banner-inner strong {
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-md);
}
.banner-inner span {
  color: var(--vt-color-text-muted);
  font-size: 12px;
}
.inline-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}
.chip {
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
}
.chip > span {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--vt-color-text);
  font-size: 12px;
}
.chip.subtle {
  background: var(--vt-color-surface-muted);
}
.note {
  max-width: 240px;
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: 12px;
}
</style>
