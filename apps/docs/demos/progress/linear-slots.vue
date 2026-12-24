<script setup lang="ts">
import { ref } from 'vue'
import { VtProgressLinear } from '@vuetique/ui'

const value = ref(78)
const buffer = ref(60)
</script>

<template>
  <div class="stack">
    <div>
      <p class="caption">默认插槽：接收 value（当前进度百分比）</p>
      <VtProgressLinear v-model="value" color="primary" height="20" aria-label="技能熟练度">
        <template #default="{ value: current }">
          <span class="label">{{ Math.ceil(current) }}%</span>
        </template>
      </VtProgressLinear>
    </div>

    <div>
      <p class="caption">插槽同时接收 buffer（缓冲百分比）</p>
      <VtProgressLinear
        :model-value="value"
        :buffer-value="buffer"
        color="primary"
        height="20"
        aria-label="进度与缓冲"
      >
        <template #default="{ value: current, buffer: buffered }">
          <span class="label">{{ Math.ceil(current) }}% / 缓冲 {{ Math.ceil(buffered) }}%</span>
        </template>
      </VtProgressLinear>
    </div>

    <div class="controls">
      <label>
        进度 {{ value }}
        <input v-model.number="value" type="range" min="0" max="100" />
      </label>
      <label>
        缓冲 {{ buffer }}
        <input v-model.number="buffer" type="range" min="0" max="100" />
      </label>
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
.label {
  font-size: 12px;
  font-weight: 600;
  color: var(--vt-color-text);
}
.controls {
  display: grid;
  gap: 10px;
  font-size: 13px;
}
.controls input {
  width: 100%;
}
</style>
