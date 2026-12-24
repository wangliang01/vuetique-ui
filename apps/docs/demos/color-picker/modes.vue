<script setup lang="ts">
import { ref } from 'vue'
import { VtColorPicker } from '@vuetique/ui'

const color = ref('#FF9F43')
const mode = ref<'hex' | 'rgb' | 'hsl'>('hex')
const rgbColor = ref('rgb(40, 199, 111)')
</script>

<template>
  <div class="color-picker-modes">
    <div class="color-picker-modes__item">
      <VtColorPicker v-model="color" v-model:mode="mode" :modes="['hex', 'rgb', 'hsl']" />
      <p>
        受控模式：<code>{{ mode.toUpperCase() }}</code> / <code>{{ color }}</code>
      </p>
    </div>
    <div class="color-picker-modes__item">
      <VtColorPicker
        v-model="rgbColor"
        mode="rgb"
        :modes="['hex', 'rgb']"
        :hide-alpha="true"
        :elevation="4"
      />
      <p>
        仅 hex / rgb，隐藏透明度：<code>{{ rgbColor }}</code>
      </p>
    </div>
  </div>
</template>

<style scoped>
.color-picker-modes {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.color-picker-modes__item {
  display: grid;
  justify-items: start;
  gap: 10px;
}

.color-picker-modes__item p {
  max-width: 300px;
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.color-picker-modes__item code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
