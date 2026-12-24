<script setup lang="ts">
import { VtProgressLinear } from '@vuetique/ui'

const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const
</script>

<template>
  <div class="stack">
    <div>
      <p class="caption">语义色：color 同时决定进度条与默认轨道颜色（轨道默认为 track 色）</p>
      <div class="bars">
        <VtProgressLinear
          v-for="color in colors"
          :key="color"
          :model-value="65"
          :color="color"
          :aria-label="color"
        />
      </div>
    </div>

    <div>
      <p class="caption">bg-color / bg-opacity：单独控制轨道</p>
      <div class="bars">
        <VtProgressLinear
          :model-value="65"
          color="primary"
          bg-color="primary"
          :bg-opacity="0.16"
          aria-label="主色轨道 16%"
        />
        <VtProgressLinear
          :model-value="65"
          color="success"
          bg-color="success"
          :bg-opacity="0.3"
          aria-label="成功色轨道 30%"
        />
      </div>
    </div>

    <div>
      <p class="caption">任意 CSS 颜色：color / bg-color 都接受 #hex、rgb()、var(--*)</p>
      <VtProgressLinear
        :model-value="65"
        color="#3b5998"
        bg-color="rgba(59, 89, 152, 0.16)"
        aria-label="自定义颜色"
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
.bars {
  display: grid;
  gap: 12px;
}
</style>
