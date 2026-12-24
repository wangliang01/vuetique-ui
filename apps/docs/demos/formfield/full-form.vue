<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  VtBtn,
  VtCheckbox,
  VtFormField,
  VtTextField,
  VtRadioGroup,
  type RadioOption
} from '@vuetique/ui'

const plans: RadioOption[] = [
  { label: '基础版', value: 'basic' },
  { label: '专业版', value: 'pro' },
  { label: '旗舰版', value: 'max' }
]

const form = reactive<{ name: string; email: string; plan: string; agreed: boolean }>({
  name: '',
  email: '',
  plan: '',
  agreed: false
})
const touched = reactive({ name: false, email: false, plan: false, agreed: false })
const result = ref('')

const errors = computed(() => {
  const out = { name: '', email: '', plan: '', agreed: '' }
  if (touched.name && !form.name.trim()) out.name = '请输入姓名'
  if (touched.email) {
    if (!form.email.trim()) out.email = '请输入邮箱'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) out.email = '邮箱格式不正确'
  }
  if (touched.plan && !form.plan) out.plan = '请选择套餐'
  if (touched.agreed && form.agreed !== true) out.agreed = '请先同意服务条款'
  return out
})

function submit() {
  touched.name = touched.email = touched.plan = touched.agreed = true
  if (Object.values(errors.value).some(Boolean)) {
    result.value = ''
    return
  }
  result.value = JSON.stringify({ ...form, agreed: form.agreed === true })
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <div class="grid2">
      <VtFormField label="姓名" :error="errors.name" required>
        <VtTextField
          v-model="form.name"
          placeholder="怎么称呼你"
          autocomplete="name"
          @blur="touched.name = true"
        />
      </VtFormField>
      <VtFormField label="邮箱" :error="errors.email" required>
        <VtTextField
          v-model="form.email"
          type="email"
          placeholder="name@example.com"
          autocomplete="email"
          @blur="touched.email = true"
        />
      </VtFormField>
    </div>
    <VtFormField label="套餐" :error="errors.plan" required>
      <VtRadioGroup
        v-model="form.plan"
        :options="plans"
        inline
        direction="horizontal"
        @update:model-value="touched.plan = true"
      />
    </VtFormField>
    <VtFormField label="我已阅读并同意《服务条款》" :error="errors.agreed" required>
      <VtCheckbox
        v-model="form.agreed"
        name="agreed"
        :value="true"
        :rules="[(value) => (value ? true : '请先同意服务条款')]"
        @update:model-value="touched.agreed = true"
      />
    </VtFormField>
    <div class="row">
      <VtBtn type="submit">提交</VtBtn>
      <output v-if="result" class="out">{{ result }}</output>
    </div>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  gap: 14px;
  justify-items: start;
  width: 100%;
  max-width: 560px;
}
.grid2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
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
  word-break: break-all;
}
@media (max-width: 560px) {
  .grid2 {
    grid-template-columns: 1fr;
  }
}
</style>
