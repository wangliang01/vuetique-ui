<script setup lang="ts">
import { ref } from 'vue'
import { VtTimePicker } from '@vuetique/ui'

const time = ref('09:45')
</script>

<template>
  <div class="time-picker-readonly">
    <VtTimePicker v-model="time" readonly />
    <p class="time-picker-readonly__value">
      当前值：<code>{{ time }}</code
      >（readonly：可看不可改）
    </p>
  </div>
</template>

<style scoped>
.time-picker-readonly {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.time-picker-readonly__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.time-picker-readonly__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
