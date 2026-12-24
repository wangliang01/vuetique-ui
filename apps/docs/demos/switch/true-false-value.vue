<script setup lang="ts">
import { ref } from 'vue'
import { VtSwitch } from '@vuetique/ui'

const modelValue = ref('no')
</script>

<template>
  <div class="row">
    <VtSwitch v-model="modelValue" label="自定义 true / false" true-value="yes" false-value="no" />
    <span class="hint">当前：{{ modelValue }}</span>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.hint {
  font-size: 14px;
  color: var(--vp-c-text-2);
}
</style>
