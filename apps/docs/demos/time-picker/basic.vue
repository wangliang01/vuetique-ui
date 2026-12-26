<script setup lang="ts">
import { ref } from 'vue'
import { VtTimePicker } from '@vuetique/ui'

const time = ref('14:30')
</script>

<template>
  <div class="time-picker-basic">
    <VtTimePicker v-model="time" />
    <p class="time-picker-basic__value">
      当前值：<code>{{ time }}</code>
    </p>
  </div>
</template>

<style scoped>
.time-picker-basic {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.time-picker-basic__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.time-picker-basic__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
