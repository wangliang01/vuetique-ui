<script setup lang="ts">
import { ref } from 'vue'
import { VtDateInput } from '@vuetique/ui'

const multiple = ref<Date[]>([])
const instant = ref<Date | null>(new Date(2026, 11, 25))
</script>

<template>
  <div class="date-input-modes">
    <div>
      <p class="date-input-modes__caption">multiple="3"：最多选 3 天，面板保持打开</p>
      <VtDateInput v-model="multiple" multiple="3" label="多选日期" placeholder="选择最多 3 天" />
    </div>
    <div>
      <p class="date-input-modes__caption">hide-actions：选中即写回，单选立即关闭</p>
      <VtDateInput v-model="instant" hide-actions label="即时生效" />
    </div>
  </div>
</template>

<style scoped>
.date-input-modes {
  display: grid;
  gap: 20px;
  max-width: 360px;
}

.date-input-modes__caption {
  margin: 0 0 8px;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
