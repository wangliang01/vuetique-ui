<script setup lang="ts">
import { ref } from 'vue'
import { VtDateInput, VtForm, VtFormField } from '@vuetique/ui'

const required = (value: unknown) => Boolean(value) || '请选择日期'
const date = ref<Date | null>(null)
</script>

<template>
  <div class="date-input-validation">
    <VtForm>
      <VtFormField label="生日">
        <VtDateInput v-model="date" :rules="[required]" placeholder="可手动输入，如 2026-12-25" />
      </VtFormField>
    </VtForm>
    <p class="date-input-validation__hint">
      支持手输格式：2026-12-25 / 2026/12/25 / 2026.12.25 / 2026年12月25日
    </p>
  </div>
</template>

<style scoped>
.date-input-validation {
  display: grid;
  gap: 12px;
  max-width: 360px;
}

.date-input-validation__hint {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-font-size-sm);
}
</style>
