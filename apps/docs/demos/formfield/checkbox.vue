<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtCheckbox, VtFormField } from '@vuetique/ui'

const agreed = ref(false)
const error = ref('')

function submit() {
  error.value = agreed.value ? '' : '请先勾选同意后再提交'
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <VtFormField label="我已阅读并同意《服务条款》" :error="error" required>
      <VtCheckbox
        v-model="agreed"
        name="agree"
        :value="true"
        :rules="[(value) => (value ? true : '请先勾选同意后再提交')]"
        @update:model-value="error = ''"
      />
    </VtFormField>
    <VtBtn type="submit" size="small">提交</VtBtn>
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
