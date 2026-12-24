<script setup lang="ts">
import { VtProgressCircular } from '@vuetique/ui'

const presets = ['x-small', 'small', 'default', 'large', 'x-large'] as const
</script>

<template>
  <div class="stack">
    <div>
      <p class="caption">确定进度：25 / 60 / 100（color 指定语义色）</p>
      <div class="row">
        <VtProgressCircular :model-value="25" color="primary" aria-label="25%" />
        <VtProgressCircular :model-value="60" color="success" aria-label="60%" />
        <VtProgressCircular :model-value="100" color="info" aria-label="100%" />
      </div>
    </div>

    <div>
      <p class="caption">size 预设：x-small 16 / small 24 / default 32 / large 48 / x-large 64</p>
      <div class="row">
        <VtProgressCircular
          v-for="preset in presets"
          :key="preset"
          :size="preset"
          :model-value="70"
          color="primary"
          :aria-label="preset"
        />
      </div>
    </div>

    <div>
      <p class="caption">数字尺寸与描边宽度：size 54 / width 5</p>
      <div class="row">
        <VtProgressCircular :model-value="65" :size="54" color="primary" aria-label="54px" />
        <VtProgressCircular
          :model-value="65"
          :size="54"
          :width="8"
          color="warning"
          aria-label="54px 宽描边"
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
