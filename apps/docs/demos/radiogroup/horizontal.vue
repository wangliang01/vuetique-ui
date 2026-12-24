<script setup lang="ts">
import { ref } from 'vue'
import { VtRadioGroup, type RadioOption } from '@vuetique/ui'

const billing = ref('yearly')
const options: RadioOption[] = [
  { label: '按月付费', value: 'monthly' },
  { label: '按年付费', value: 'yearly' },
  { label: '一次性买断', value: 'lifetime' }
]
</script>

<template>
  <div class="stack">
    <VtRadioGroup
      v-model="billing"
      :options="options"
      inline
      direction="horizontal"
      aria-label="付费方式"
    />
    <span class="hint">inline 横向铺排；direction=horizontal 时方向键改用 ← →</span>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 10px;
  justify-items: start;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
