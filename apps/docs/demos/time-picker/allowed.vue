<script setup lang="ts">
import { ref } from 'vue'
import { VtTimePicker } from '@vuetique/ui'

/** 营业时间 08:30 – 18:00，且分钟只允许 15 的整数倍 */
const time = ref('09:30')
const allowedMinutes = (minute: number) => minute % 15 === 0
</script>

<template>
  <div class="time-picker-allowed">
    <VtTimePicker
      v-model="time"
      min="08:30"
      max="18:00"
      format="24hr"
      :allowed-minutes="allowedMinutes"
    />
    <p class="time-picker-allowed__value">
      当前值：<code>{{ time }}</code>
    </p>
  </div>
</template>

<style scoped>
.time-picker-allowed {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.time-picker-allowed__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.time-picker-allowed__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
