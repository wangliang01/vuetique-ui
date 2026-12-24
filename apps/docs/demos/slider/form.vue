<script setup lang="ts">
import { ref } from 'vue'
import { VtSlider } from '@vuetique/ui'

const result = ref('')
const price = ref(30)

// rules 与 VtForm / VtFormField 协作：错误文案由字段外壳展示
const rules = [(value: unknown) => (Number(value) >= 50 ? true : '价格不能低于 50')]

function onSubmit(event: Event) {
  const data = new FormData(event.target as HTMLFormElement)
  result.value = `price = ${data.get('price')}`
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <VtSlider v-model="price" :rules="rules" name="price" label="价格" />
    <div class="row">
      <button type="submit" class="btn">提交表单</button>
      <output class="out">{{ result || '点击提交，查看 FormData' }}</output>
    </div>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  gap: 12px;
  justify-items: start;
}
.row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.btn {
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-button-brand-text, #fff);
  background: var(--vp-c-brand-1);
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}
.out {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
