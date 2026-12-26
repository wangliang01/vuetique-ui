<script setup lang="ts">
import { ref } from 'vue'
import { VtTimePicker } from '@vuetique/ui'

const time = ref('10:45')
</script>

<template>
  <div class="time-picker-ampm-title">
    <VtTimePicker v-model="time" ampm-in-title title="预约时间" color="info" />
    <p class="time-picker-ampm-title__value">
      当前值：<code>{{ time }}</code>
    </p>
  </div>
</template>

<style scoped>
.time-picker-ampm-title {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.time-picker-ampm-title__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.time-picker-ampm-title__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
