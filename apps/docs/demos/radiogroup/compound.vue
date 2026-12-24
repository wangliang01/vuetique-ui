<script setup lang="ts">
import { ref } from 'vue'
import { VtRadioGroup, VtRadio } from '@vuetique/ui'

const plan = ref('pro')
const plans = [
  { value: 'basic', title: '基础版', desc: '单项目 · 社区支持' },
  { value: 'pro', title: '专业版', desc: '10 个项目 · 工单支持' },
  { value: 'max', title: '旗舰版', desc: '不限项目 · 专属客服' }
]
</script>

<template>
  <div class="split">
    <VtRadioGroup v-model="plan" aria-label="套餐">
      <VtRadio v-for="item in plans" :key="item.value" :value="item.value">
        <span class="title">{{ item.title }}</span>
        <span class="desc">{{ item.desc }}</span>
      </VtRadio>
    </VtRadioGroup>
    <span class="hint">v-model：{{ plan }}</span>
  </div>
</template>

<style scoped>
.split {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
}
.title {
  display: block;
  font-weight: 500;
}
.desc {
  display: block;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
  padding-top: 2px;
}
</style>
