<script setup lang="ts">
import { ref } from 'vue'
import { VtSwitch } from '@vuetique/ui'

const result = ref('')
const notify = ref('yes')

// 传 name 后，无头内核会渲染一个隐藏 checkbox 参与原生表单提交
function onSubmit(event: Event) {
  const data = new FormData(event.target as HTMLFormElement)
  result.value = data.has('notify')
    ? `notify = ${data.get('notify')}`
    : '（未勾选：FormData 里没有 notify）'
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <div class="row">
      <VtSwitch v-model="notify" name="notify" value="yes" false-value="no" label="接收更新邮件" />
    </div>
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
.hint {
  font-size: 14px;
  color: var(--vp-c-text-2);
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
