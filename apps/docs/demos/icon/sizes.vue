<script setup lang="ts">
import { VtIcon } from '@vuetique/ui'

const keywordSizes = [
  { size: 'x-small', hint: '1em' },
  { size: 'small', hint: '1.25em' },
  { size: 'default', hint: '1.5em' },
  { size: 'large', hint: '1.75em' },
  { size: 'x-large', hint: '2em' }
]

const customSizes = [
  { size: 16, hint: '16px' },
  { size: 20, hint: '20px' },
  { size: 24, hint: '24px' },
  { size: 32, hint: '32px' },
  { size: '1.25rem', hint: '1.25rem' }
]
</script>

<template>
  <div class="stack">
    <div class="group">
      <p class="caption">档位：x-small / small / default / large / x-large</p>
      <div class="row">
        <div v-for="item in keywordSizes" :key="item.size" class="item">
          <VtIcon icon="tabler-home" :size="item.size" />
          <span class="meta">
            <code>{{ item.size }}</code>
            <span>{{ item.hint }}</span>
          </span>
        </div>
      </div>
    </div>

    <div class="group">
      <p class="caption">数字按 px，CSS 长度原样使用</p>
      <div class="row">
        <div v-for="item in customSizes" :key="item.hint" class="item">
          <VtIcon icon="tabler-star" :size="item.size" color="warning" />
          <span class="meta">
            <code>{{ JSON.stringify(item.size) }}</code>
            <span>{{ item.hint }}</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
}
.group {
  display: grid;
  gap: 8px;
}
.caption {
  margin: 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px;
}
.item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
  color: var(--vt-color-text);
}
.meta {
  display: grid;
  gap: 2px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.meta code {
  color: var(--vt-color-text);
}
</style>
