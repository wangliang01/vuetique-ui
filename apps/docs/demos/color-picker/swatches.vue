<script setup lang="ts">
import { ref } from 'vue'
import { VtColorPicker } from '@vuetique/ui'

const color = ref('#7367F0')
const compactColor = ref('#28C76F')

const swatches = [
  ['#7367F0', '#808390', '#28C76F'],
  ['#00BAD1', '#FF9F43', '#FF4C51'],
  ['#7367F0', '#28C76F', '#FF9F43']
]
</script>

<template>
  <div class="color-picker-swatches">
    <div class="color-picker-swatches__item">
      <VtColorPicker v-model="color" :swatches="swatches" :swatches-max-height="120" />
      <p>
        自定义预设色：<code>{{ color }}</code>
      </p>
    </div>
    <div class="color-picker-swatches__item">
      <VtColorPicker
        v-model="compactColor"
        :hide-inputs="true"
        :swatches="['#7367F0', '#28C76F', '#FF9F43']"
        :swatches-max-height="60"
      />
      <p>
        隐藏输入，仅保留面板、滑杆与预设色：<code>{{ compactColor }}</code>
      </p>
      <VtColorPicker :model-value="compactColor" disabled :swatches="['#7367F0', '#28C76F']" />
      <p>禁用状态</p>
    </div>
  </div>
</template>

<style scoped>
.color-picker-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.color-picker-swatches__item {
  display: grid;
  justify-items: start;
  gap: 10px;
}

.color-picker-swatches__item p {
  max-width: 300px;
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.color-picker-swatches__item code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
