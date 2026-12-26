<script setup lang="ts">
import { ref } from 'vue'
import { VtDatePicker } from '@vuetique/ui'

const today = new Date()
const inTwoWeeks = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14)

/** 左：min / max 限制区间；右：只允许工作日 */
const booking = ref<Date | null>(null)
const workday = ref<Date | null>(null)
</script>

<template>
  <div class="date-picker-constraints">
    <div>
      <p class="date-picker-constraints__caption">min / max：两周内可选</p>
      <VtDatePicker v-model="booking" :min="today" :max="inTwoWeeks" />
    </div>
    <div>
      <p class="date-picker-constraints__caption">allowedDates：仅工作日</p>
      <VtDatePicker
        v-model="workday"
        :allowed-dates="(date: Date) => date.getDay() !== 0 && date.getDay() !== 6"
      />
    </div>
  </div>
</template>

<style scoped>
.date-picker-constraints {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.date-picker-constraints__caption {
  margin: 0 0 8px;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
