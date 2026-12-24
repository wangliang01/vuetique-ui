<script setup lang="ts">
import { ref } from 'vue'
import { VtCheckbox } from '@vuetique/ui'

const result = ref('')

// 同名多个复选框：value 是 Vuetify 风格的选中值，也会作为原生表单提交值。
function onSubmit(event: Event) {
  const data = new FormData(event.target as HTMLFormElement)
  const values = data.getAll('topics')
  result.value = values.length ? values.join('，') : '（未勾选任何渠道）'
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <div class="row">
      <VtCheckbox name="topics" value="email" model-value="email" label="邮件" />
      <VtCheckbox name="topics" value="sms" label="短信" />
      <VtCheckbox name="topics" value="inbox" label="站内信" />
    </div>
    <div class="row">
      <button type="submit" class="btn">提交表单</button>
      <output class="out">FormData topics：{{ result || '点击提交，查看 FormData' }}</output>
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
  flex-wrap: wrap;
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
