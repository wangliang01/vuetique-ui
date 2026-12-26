<script setup lang="ts">
import { ref } from 'vue'
import { VtDateInput } from '@vuetique/ui'

const date = ref<Date | null>(null)
</script>

<template>
  <div class="date-input-basic">
    <VtDateInput v-model="date" label="预约日期" placeholder="选择日期" clearable />
    <p class="date-input-basic__value">
      当前值：<code>{{ date ? date.toLocaleDateString('zh-CN') : '未选择' }}</code>
    </p>
  </div>
</template>

<style scoped>
.date-input-basic {
  display: grid;
  gap: 12px;
  max-width: 320px;
}

.date-input-basic__value {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}

.date-input-basic__value code {
  color: var(--vt-color-text);
  font-weight: var(--vt-font-weight-semibold);
}
</style>
