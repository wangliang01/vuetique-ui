<script setup lang="ts">
import { ref } from 'vue'
import { VtTimePicker } from '@vuetique/ui'

const time = ref('20:15')
</script>

<template>
  <div class="time-picker-format">
    <VtTimePicker v-model="time" format="24hr" />
    <p class="time-picker-format__value">
      当前值：<code>{{ time }}</code>
    </p>
  </div>
</template>

<style scoped>
.time-picker-format {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.time-picker-format__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.time-picker-format__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
