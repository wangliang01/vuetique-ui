<script setup lang="ts">
import { ref } from 'vue'
import { VtDatePicker } from '@vuetique/ui'

const viewMode = ref<'month' | 'months' | 'year'>('month')
const date = ref<Date | null>(new Date(2026, 11, 25))
</script>

<template>
  <div class="date-picker-view-mode">
    <VtDatePicker v-model="date" v-model:view-mode="viewMode" />
    <p class="date-picker-view-mode__value">
      当前视图：<code>{{ viewMode }}</code>
    </p>
  </div>
</template>

<style scoped>
.date-picker-view-mode {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.date-picker-view-mode__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.date-picker-view-mode__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
