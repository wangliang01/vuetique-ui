<script setup lang="ts">
import { ref } from 'vue'
import { VtSlideGroup, VtSlideGroupItem } from '@vuetique/ui'

// CRM 收入报告概览的写法：mandatory + show-arrows，插槽取 isSelected / toggle，
// 最后一项不传 value（以索引兜底）作为“添加”入口
const currentTab = ref(0)
const reports = [
  { title: '销售额', value: '$42.5k' },
  { title: '访问量', value: '8.2k' },
  { title: '订单数', value: '1,240' },
  { title: '转化率', value: '3.8%' }
]
</script>

<template>
  <div class="stack">
    <VtSlideGroup
      v-model="currentTab"
      show-arrows="always"
      mandatory
      aria-label="收入报告"
      class="reports"
    >
      <VtSlideGroupItem
        v-for="(report, index) in reports"
        :key="report.title"
        :value="index"
        v-slot="{ isSelected, toggle }"
      >
        <button
          type="button"
          class="card"
          :class="{ active: isSelected }"
          :aria-pressed="isSelected"
          @click="toggle"
        >
          <span class="title">{{ report.title }}</span>
          <strong>{{ report.value }}</strong>
        </button>
      </VtSlideGroupItem>
      <VtSlideGroupItem v-slot="{ isSelected, toggle }">
        <button
          type="button"
          class="card add"
          :class="{ active: isSelected }"
          :aria-pressed="isSelected"
          @click="toggle"
        >
          <span class="title">添加</span>
          <strong>+</strong>
        </button>
      </VtSlideGroupItem>
    </VtSlideGroup>
    <span class="hint"
      >当前索引：{{ currentTab }}（最后一项未传 value，索引为 {{ reports.length }}）</span
    >
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.reports {
  max-width: 460px;
}
.card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  inline-size: 112px;
  block-size: 96px;
  margin-inline-end: 12px;
  padding: 0;
  font: inherit;
  color: var(--vt-color-text);
  background: var(--vt-color-surface);
  border: 1px dashed var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  cursor: pointer;
}
.card.active {
  border-style: solid;
  border-color: var(--vt-color-primary);
  background: var(--vt-color-primary-soft);
}
.card.add {
  border-style: dashed;
}
.title {
  font-size: 13px;
  color: var(--vt-color-text-muted);
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
