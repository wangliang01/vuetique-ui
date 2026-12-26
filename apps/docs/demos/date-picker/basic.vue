<script setup lang="ts">
import { ref } from 'vue'
import { VtDatePicker } from '@vuetique/ui'

const date = ref<Date | null>(new Date(2026, 11, 25))
</script>

<template>
  <div class="date-picker-basic">
    <VtDatePicker v-model="date" />
    <p class="date-picker-basic__value">
      当前值：<code>{{ date ? date.toLocaleDateString('zh-CN') : '未选择' }}</code>
    </p>
  </div>
</template>

<style scoped>
.date-picker-basic {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.date-picker-basic__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.date-picker-basic__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
