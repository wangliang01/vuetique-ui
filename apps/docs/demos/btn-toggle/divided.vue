<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtBtnToggle } from '@vuetique/ui'

// Apex 图表页的周期切换器：outlined + color primary + compact + divided，按钮未传 value
const period = ref(0)
const periods = ['Daily', 'Monthly', 'Yearly']
</script>

<template>
  <div class="stack">
    <VtBtnToggle
      v-model="period"
      variant="outlined"
      color="primary"
      density="compact"
      divided
      aria-label="统计周期"
    >
      <VtBtn v-for="label in periods" :key="label">{{ label }}</VtBtn>
    </VtBtnToggle>
    <span class="hint">divided 在按钮之间画分隔线，当前值：{{ period }}</span>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
