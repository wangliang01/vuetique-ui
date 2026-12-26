<script setup lang="ts">
import { ref } from 'vue'
import { VtDateInput } from '@vuetique/ui'

const range = ref<Date[]>([])
</script>

<template>
  <div class="date-input-range">
    <VtDateInput v-model="range" label="出行日期" placeholder="选择起止日期" multiple="range" />
    <p class="date-input-range__value">
      当前值：<code>{{
        range.length >= 2
          ? `${range[0]!.toLocaleDateString('zh-CN')} ~ ${range[range.length - 1]!.toLocaleDateString('zh-CN')}`
          : '未选择'
      }}</code>
    </p>
  </div>
</template>

<style scoped>
.date-input-range {
  display: grid;
  gap: 12px;
  max-width: 360px;
}

.date-input-range__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.date-input-range__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
