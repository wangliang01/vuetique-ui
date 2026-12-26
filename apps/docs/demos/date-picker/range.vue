<script setup lang="ts">
import { computed, ref } from 'vue'
import { VtDatePicker } from '@vuetique/ui'

const range = ref<Date[]>([])
const label = computed(() => {
  if (range.value.length === 0) return '未选择'
  const start = range.value[0]!.toLocaleDateString('zh-CN')
  const end = range.value[range.value.length - 1]!.toLocaleDateString('zh-CN')
  return range.value.length === 1
    ? `${start} 起`
    : `${start} ~ ${end}（共 ${range.value.length} 天）`
})
</script>

<template>
  <div class="date-picker-range">
    <VtDatePicker v-model="range" multiple="range" />
    <p class="date-picker-range__value">{{ label }}</p>
  </div>
</template>

<style scoped>
.date-picker-range {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.date-picker-range__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
