<script setup lang="ts">
import { VtProgressLinear } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <div>
      <p class="caption">buffer-value：缓冲进度（视频加载等场景）</p>
      <VtProgressLinear
        :model-value="30"
        :buffer-value="60"
        color="primary"
        height="8"
        aria-label="缓冲 60%"
      />
    </div>

    <div>
      <p class="caption">stream：缓冲区边缘的虚线流动</p>
      <VtProgressLinear
        :model-value="35"
        :buffer-value="65"
        stream
        color="info"
        height="8"
        aria-label="流式缓冲"
      />
    </div>

    <div>
      <p class="caption">striped：确定进度的斜纹动画</p>
      <VtProgressLinear
        :model-value="55"
        striped
        color="warning"
        height="12"
        aria-label="条纹进度"
      />
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 20px;
  width: 100%;
  max-width: 520px;
}
.caption {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
