<script setup lang="ts">
import { ref } from 'vue'
import { VtFormField, VtOtpInput } from '@vuetique/ui'

const code = ref('')
const finished = ref('')

const required = (value: unknown) => String(value).length === 6 || '请输入完整的 6 位验证码'
</script>

<template>
  <div class="stack">
    <VtFormField label="短信验证码" hint="填满 6 位后自动提交" required>
      <VtOtpInput v-model="code" :rules="[required]" @finish="finished = $event" />
    </VtFormField>
    <output class="value">完成事件：{{ finished || '（未完成）' }}</output>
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
