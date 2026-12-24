<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtFormField, VtRadioGroup, type RadioOption } from '@vuetique/ui'

const plan = ref('')
const error = ref('')
const options: RadioOption[] = [
  { label: '基础版', value: 'basic' },
  { label: '专业版', value: 'pro' },
  { label: '旗舰版', value: 'max' }
]

function submit() {
  error.value = plan.value ? '' : '请选择套餐'
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <VtFormField label="套餐" description="可随时升级，差价按天折算" :error="error" required>
      <VtRadioGroup v-model="plan" :options="options" @update:model-value="error = ''" />
    </VtFormField>
    <VtBtn type="submit" size="small">确认套餐</VtBtn>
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
</style>
