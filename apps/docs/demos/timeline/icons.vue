<script setup lang="ts">
import { VtTimeline, VtTimelineItem } from '@vuetique/ui'
</script>

<template>
  <div class="icons-demo">
    <VtTimeline truncate-line="both" line-color="info" line-thickness="2">
      <VtTimelineItem icon="tabler-check" icon-color="success" size="default">
        <div class="row">
          <strong>图标 + 语义色</strong>
          <span>surface 圆点内放置 success 图标。</span>
        </div>
      </VtTimelineItem>

      <VtTimelineItem
        icon="tabler-star"
        icon-color="var(--vt-color-text-on-accent)"
        dot-color="warning"
        fill-dot
        :elevation="3"
        size="large"
      >
        <div class="row">
          <strong>填充圆点 + 阴影</strong>
          <span>fill-dot 铺满 46px 圆点，elevation 3 抬高层次。</span>
        </div>
      </VtTimelineItem>

      <VtTimelineItem dot-color="primary" fill-dot size="x-small">
        <template #icon>
          <span class="badge">3</span>
        </template>
        <div class="row">
          <strong>自定义 #icon 插槽</strong>
          <span>x-small 圆点（22px）内渲染自定义徽标。</span>
        </div>
      </VtTimelineItem>

      <VtTimelineItem hide-dot>
        <div class="row">
          <strong>hide-dot</strong>
          <span>隐藏圆点，仅保留前后连线。</span>
        </div>
      </VtTimelineItem>

      <VtTimelineItem hide-opposite dot-color="#7c3aed" size="small">
        <div class="row">
          <strong>自定义圆点颜色 + hide-opposite</strong>
          <span>任意 CSS 颜色走局部变量，对侧插槽不渲染。</span>
        </div>
        <template #opposite>
          <span class="opposite">不会显示</span>
        </template>
      </VtTimelineItem>
    </VtTimeline>
  </div>
</template>

<style scoped>
.icons-demo {
  width: 100%;
  max-width: 560px;
}
.row {
  display: grid;
  gap: 2px;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
.row strong {
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-md);
  font-weight: 600;
}
.badge {
  color: var(--vt-color-text-on-accent);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}
.opposite {
  color: var(--vt-color-text-muted);
}
</style>
