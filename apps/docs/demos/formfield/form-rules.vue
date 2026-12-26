<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtForm, VtFormField, VtTextField } from '@vuetique/ui'

const email = ref('')
const result = ref('')
const form = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const emailRules = [
  (v: unknown) => Boolean(v) || '请输入邮箱',
  (v: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)) || '邮箱格式不正确'
]

async function submit() {
  const outcome = await form.value?.validate()
  result.value = outcome?.valid ? `已提交：${email.value}` : '请先修正表单错误'
}

function reset() {
  email.value = ''
  result.value = ''
  void form.value?.reset()
}
</script>

<template>
  <VtForm
    class="d-flex flex-column gap-3 w-100"
    style="max-width: 360px"
    validate-on="input"
    @submit.prevent="submit"
  >
    <VtFormField label="邮箱" hint="用于接收账单与通知，不会对外公开">
      <VtTextField
        v-model="email"
        type="email"
        placeholder="name@example.com"
        :rules="emailRules"
      />
    </VtFormField>
    <div class="d-flex flex-wrap align-center gap-3">
      <VtBtn type="submit">提交</VtBtn>
      <VtBtn variant="outlined" type="button" @click="reset">重置</VtBtn>
      <output v-if="result" class="text-mono text-caption text-disabled">{{ result }}</output>
    </div>
  </VtForm>
</template>
