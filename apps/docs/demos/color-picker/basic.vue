<script setup lang="ts">
import { ref } from 'vue'
import { VtColorPicker } from '@vuetique/ui'

const color = ref('#7367F0')
</script>

<template>
  <div class="color-picker-basic">
    <VtColorPicker v-model="color" />
    <p class="color-picker-basic__value">
      当前值：<code>{{ color }}</code>
    </p>
  </div>
</template>

<style scoped>
.color-picker-basic {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.color-picker-basic__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.color-picker-basic__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
