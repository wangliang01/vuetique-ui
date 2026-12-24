<script setup lang="ts">
import { VtProgressCircular } from '@vuetique/ui'

const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const
</script>

<template>
  <div class="stack">
    <div>
      <p class="caption">indeterminate：持续旋转，省略 aria-valuenow</p>
      <div class="row">
        <VtProgressCircular
          v-for="color in colors"
          :key="color"
          indeterminate
          :color="color"
          :aria-label="`${color} 加载中`"
        />
      </div>
    </div>

    <div>
      <p class="caption">indeterminate="disable-shrink"：只旋转，不做伸缩</p>
      <div class="row">
        <VtProgressCircular indeterminate color="primary" aria-label="默认伸缩" />
        <VtProgressCircular
          indeterminate="disable-shrink"
          :size="48"
          :width="5"
          color="error"
          aria-label="不伸缩"
        />
      </div>
    </div>

    <div>
      <p class="caption">bg-color：底环颜色，默认 --vt-color-border</p>
      <div class="row">
        <VtProgressCircular
          :model-value="65"
          color="primary"
          bg-color="info"
          aria-label="info 底环"
        />
        <VtProgressCircular
          :model-value="65"
          color="success"
          bg-color="success"
          aria-label="success 底环"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 22px;
  width: 100%;
}
.caption {
  margin: 0 0 10px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  align-items: center;
}
</style>
