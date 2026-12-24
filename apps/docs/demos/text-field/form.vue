<script setup lang="ts">
import { ref } from 'vue'
import { VtTextField } from '@vuetique/ui'

const result = ref('')

// VtTextField 把 name 等原生属性透传到 <input>，直接参与原生表单提交
function onSubmit(event: Event) {
  const data = new FormData(event.target as HTMLFormElement)
  const entries = [...data.entries()].map(([key, value]) => `${key}=${value}`)
  result.value = entries.length ? entries.join('，') : '（空）'
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <VtTextField
      name="email"
      type="email"
      label="工作邮箱"
      default-value="liang@example.com"
      placeholder="name@example.com"
      hint="原生 name 属性会参与 FormData 提交"
    />
    <div class="actions">
      <button type="submit" class="btn">提交表单</button>
      <output class="out">FormData：{{ result || '点击提交，查看 FormData' }}</output>
    </div>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  gap: 14px;
  width: 100%;
  max-width: 420px;
}
.actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.btn {
  height: 38px;
  padding: 0 18px;
  font-size: 13.5px;
  font-weight: 500;
  color: #fff;
  background: var(--vp-c-brand-1);
  border: 0;
  border-radius: 6px;
  cursor: pointer;
}
.out {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
