<script setup lang="ts">
import { ref } from 'vue'
import { VtOtpInput } from '@vuetique/ui'

const code = ref('')
</script>

<template>
  <div class="stack">
    <VtOtpInput v-model="code" />
    <output class="value">当前值：{{ code || '（空）' }}</output>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  width: 100%;
  max-width: 480px;
}
.value {
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
