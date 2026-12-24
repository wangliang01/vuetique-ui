<script setup lang="ts">
import { ref } from 'vue'
import { VtFormField, VtTextField } from '@vuetique/ui'

const email = ref('')
</script>

<template>
  <div class="stack">
    <VtFormField label="邮箱" description="用于接收账单与通知，不会对外公开" required>
      <VtTextField
        v-model="email"
        type="email"
        placeholder="name@example.com"
        autocomplete="email"
      />
    </VtFormField>
    <span class="hint">
      label 的 for 指向输入框 id；description 与 required 自动通过 aria-describedby / aria-required
      关联到输入框
    </span>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 10px;
  width: 100%;
  max-width: 360px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
