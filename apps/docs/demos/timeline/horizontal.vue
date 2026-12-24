<script setup lang="ts">
import { VtTimeline, VtTimelineItem } from '@vuetique/ui'

const steps = [
  { title: '下单', time: '09:12', color: 'primary', done: true },
  { title: '打包', time: '10:05', color: 'info', done: true },
  { title: '运输', time: '14:30', color: 'warning', done: true },
  { title: '签收', time: '次日', color: 'success', done: false }
]
</script>

<template>
  <div class="horizontal-demo">
    <VtTimeline
      direction="horizontal"
      align="start"
      truncate-line="both"
      line-thickness="3"
      line-color="primary"
      justify="center"
    >
      <VtTimelineItem
        v-for="step in steps"
        :key="step.title"
        :dot-color="step.color"
        :fill-dot="step.done"
        :size="step.done ? 'small' : 'default'"
      >
        <div class="step">
          <div class="step__title">{{ step.title }}</div>
          <span class="step__time">{{ step.time }}</span>
        </div>
      </VtTimelineItem>
    </VtTimeline>
  </div>
</template>

<style scoped>
.horizontal-demo {
  width: 100%;
  min-width: 480px;
  overflow-x: auto;
  padding: 8px 0;
}
.step {
  display: grid;
  gap: 4px;
  padding-inline: 8px;
  text-align: center;
}
.step__title {
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-sm);
  font-weight: 600;
  white-space: nowrap;
}
.step__time {
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-xs);
  white-space: nowrap;
}
</style>
