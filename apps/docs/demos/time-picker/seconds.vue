<script setup lang="ts">
import { ref } from 'vue'
import { VtTimePicker } from '@vuetique/ui'

const time = ref('08:15:30')
</script>

<template>
  <div class="time-picker-seconds">
    <VtTimePicker v-model="time" use-seconds />
    <p class="time-picker-seconds__value">
      当前值：<code>{{ time }}</code>
    </p>
  </div>
</template>

<style scoped>
.time-picker-seconds {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.time-picker-seconds__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.time-picker-seconds__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
