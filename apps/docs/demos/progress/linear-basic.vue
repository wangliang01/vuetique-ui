<script setup lang="ts">
import { ref } from 'vue'
import { VtProgressLinear } from '@vuetique/ui'

const value = ref(45)
const values = [0, 25, 50, 75, 100]
</script>

<template>
  <div class="stack">
    <div>
      <p class="caption">确定进度：0 / 25 / 50 / 75 / 100</p>
      <div class="bars">
        <VtProgressLinear
          v-for="item in values"
          :key="item"
          :model-value="item"
          color="primary"
          :aria-label="`${item}%`"
        />
      </div>
    </div>

    <div>
      <p class="caption">height：2 / 6（默认）/ 12 / 20</p>
      <div class="bars">
        <VtProgressLinear
          v-for="height in [2, 6, 12, 20]"
          :key="height"
          :model-value="60"
          :height="height"
          color="primary"
          :aria-label="`高度 ${height}px`"
        />
      </div>
    </div>

    <div>
      <p class="caption">rounded / rounded-bar：默认开启，可显式关闭</p>
      <div class="bars">
        <VtProgressLinear :model-value="65" color="primary" :aria-label="'胶囊形'" />
        <VtProgressLinear
          :model-value="65"
          :rounded="false"
          :rounded-bar="false"
          color="primary"
          :aria-label="'直角'"
        />
      </div>
    </div>

    <div>
      <p class="caption">v-model 联动：{{ value }}%</p>
      <VtProgressLinear v-model="value" color="primary" height="10" aria-label="拖动滑块调整进度" />
      <input v-model.number="value" class="range" type="range" min="0" max="100" />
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
.range {
  width: 100%;
  margin-top: 12px;
}
</style>
