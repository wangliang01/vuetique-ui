<script setup lang="ts">
import { computed, ref } from 'vue'
import { VtBtn, VtFormField, VtTextField } from '@vuetique/ui'

const email = ref('')
const touched = ref(false)
const submitted = ref('')

// 第一次失焦或提交后才开始报错，避免一打开就飘红
const error = computed(() => {
  if (!touched.value) return ''
  if (!email.value.trim()) return '请输入邮箱'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? '' : '邮箱格式不正确'
})

function submit() {
  touched.value = true
  if (!error.value) submitted.value = `已提交：${email.value}`
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <VtFormField label="邮箱" :error="error" required>
      <VtTextField
        v-model="email"
        type="email"
        placeholder="name@example.com"
        @blur="touched = true"
        @input="submitted = ''"
      />
    </VtFormField>
    <div class="row">
      <VtBtn type="submit">提交</VtBtn>
      <output v-if="submitted" class="out">{{ submitted }}</output>
    </div>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  gap: 12px;
  justify-items: start;
  width: 100%;
  max-width: 360px;
}
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.out {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
