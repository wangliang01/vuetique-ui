<script setup lang="ts">
import { ref } from 'vue'
import { VtDatePicker } from '@vuetique/ui'

const disabledDate = ref<Date | null>(new Date(2026, 11, 25))
const readonlyDate = ref<Date | null>(new Date(2026, 11, 25))
</script>

<template>
  <div class="date-picker-states">
    <div>
      <p class="date-picker-states__caption">disabled：完全不可交互</p>
      <VtDatePicker v-model="disabledDate" disabled />
    </div>
    <div>
      <p class="date-picker-states__caption">readonly：可翻月，不可选择</p>
      <VtDatePicker v-model="readonlyDate" readonly />
    </div>
  </div>
</template>

<style scoped>
.date-picker-states {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.date-picker-states__caption {
  margin: 0 0 8px;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
