<script setup lang="ts">
import { VtBadge } from '@vuetique/ui'

const semantic = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error'] as const
const custom = ['#3B5998', '#fafafa', 'rgba(115, 103, 240, 0.16)', 'var(--vt-color-info)']
</script>

<template>
  <div class="stack">
    <div class="group">
      <p class="caption">语义色（默认 primary；error 与 danger 共用 danger 令牌）</p>
      <div class="row">
        <VtBadge v-for="color in semantic" :key="color" :color="color" content="5">
          <span class="box">{{ color }}</span>
        </VtBadge>
      </div>
    </div>

    <div class="group">
      <p class="caption">任意 CSS 颜色（不透明背景自动选黑 / 白前景）</p>
      <div class="row">
        <VtBadge v-for="color in custom" :key="color" :color="color" content="5">
          <span class="box">{{ color }}</span>
        </VtBadge>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 20px;
  width: 100%;
}
.group {
  display: grid;
  gap: 10px;
}
.caption {
  margin: 0;
  font-size: var(--vt-font-size-sm);
  color: var(--vp-c-text-3);
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 8px 4px;
}
.box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 72px;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-sm);
}
</style>
