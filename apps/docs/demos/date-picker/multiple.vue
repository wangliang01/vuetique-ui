<script setup lang="ts">
import { computed, ref } from 'vue'
import { VtDatePicker } from '@vuetique/ui'

const dates = ref<Date[]>([])
const label = computed(() =>
  dates.value.length === 0
    ? '未选择'
    : dates.value.map((date) => date.toLocaleDateString('zh-CN')).join('、')
)
</script>

<template>
  <div class="date-picker-multiple">
    <VtDatePicker v-model="dates" :multiple="3" />
    <p class="date-picker-multiple__value">已选 {{ dates.length }} 天：{{ label }}</p>
  </div>
</template>

<style scoped>
.date-picker-multiple {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.date-picker-multiple__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
