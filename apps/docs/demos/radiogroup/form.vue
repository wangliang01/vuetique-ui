<script setup lang="ts">
import { ref } from 'vue'
import { VtRadioGroup, type RadioOption } from '@vuetique/ui'

const result = ref('')
const options: RadioOption[] = [
  { label: '华东 · 上海', value: 'east' },
  { label: '华北 · 北京', value: 'north' },
  { label: '西南 · 成都', value: 'west' }
]

// 传 name 后内核渲染一个隐藏 input，把当前选中值随原生表单提交
function onSubmit(event: Event) {
  const data = new FormData(event.target as HTMLFormElement)
  result.value = `region=${data.get('region') ?? ''}`
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <VtRadioGroup
      name="region"
      :options="options"
      default-value="west"
      inline
      direction="horizontal"
      aria-label="部署区域"
    />
    <div class="row">
      <button type="submit" class="btn">提交表单</button>
      <output class="out">FormData：{{ result || '点击提交，查看 FormData' }}</output>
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
