<script setup lang="ts">
import { ref } from 'vue'
import { VtSlideGroup, VtSlideGroupItem } from '@vuetique/ui'

const current = ref(0)
const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月']
</script>

<template>
  <div class="stack">
    <VtSlideGroup v-model="current" show-arrows="always" mandatory aria-label="月份" class="months">
      <VtSlideGroupItem
        v-for="(month, index) in months"
        :key="month"
        :value="index"
        v-slot="{ isSelected, toggle }"
      >
        <button
          type="button"
          class="chip"
          :class="{ active: isSelected }"
          :aria-pressed="isSelected"
          @click="toggle"
        >
          {{ month }}
        </button>
      </VtSlideGroupItem>
    </VtSlideGroup>
    <span class="hint">当前月份：{{ months[current] }}（数值索引 v-model）</span>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.months {
  max-width: 420px;
}
.chip {
  flex-shrink: 0;
  height: 36px;
  margin-inline-end: 8px;
  padding: 0 16px;
  font: inherit;
  color: var(--vt-color-text);
  background: var(--vt-color-surface);
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  cursor: pointer;
}
.chip.active {
  color: var(--vt-color-primary);
  border-color: var(--vt-color-primary);
  background: var(--vt-color-primary-soft);
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
