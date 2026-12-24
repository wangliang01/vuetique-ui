<script setup lang="ts">
import { VtTimeline, VtTimelineItem } from '@vuetique/ui'

const endEvents = [
  { title: '设计评审通过', time: '周一 10:00', color: 'primary', fill: true },
  { title: '开发联调完成', time: '周三 16:40', color: 'info', fill: true },
  { title: '灰度发布', time: '周五 09:30', color: 'success', fill: false }
]

const startEvents = [
  { title: '需求收集', time: '第 1 周', color: 'secondary' },
  { title: '原型确认', time: '第 2 周', color: 'primary' },
  { title: '验收上线', time: '第 4 周', color: 'success' }
]
</script>

<template>
  <div class="side-demo">
    <section class="side-demo__panel">
      <h4>side="end" · 内容在连线右侧</h4>
      <VtTimeline
        side="end"
        density="comfortable"
        line-color="primary"
        line-inset="7"
        truncate-line="both"
      >
        <VtTimelineItem
          v-for="event in endEvents"
          :key="event.title"
          :dot-color="event.color"
          :fill-dot="event.fill"
          :size="event.fill ? 'small' : 'default'"
        >
          <div class="event">{{ event.title }}</div>
          <template #opposite>
            <span class="time">{{ event.time }}</span>
          </template>
        </VtTimelineItem>
      </VtTimeline>
    </section>

    <section class="side-demo__panel">
      <h4>side="start" · 内容在连线左侧</h4>
      <VtTimeline side="start" truncate-line="both" line-thickness="3">
        <VtTimelineItem
          v-for="event in startEvents"
          :key="event.title"
          :dot-color="event.color"
          size="x-small"
        >
          <div class="event">{{ event.title }}</div>
          <template #opposite>
            <span class="time">{{ event.time }}</span>
          </template>
        </VtTimelineItem>
      </VtTimeline>
    </section>
  </div>
</template>

<style scoped>
.side-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
  width: 100%;
}
.side-demo__panel h4 {
  margin: 0 0 16px;
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-md);
  font-weight: 600;
}
.event {
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-sm);
}
.time {
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-xs);
  white-space: nowrap;
}
</style>
