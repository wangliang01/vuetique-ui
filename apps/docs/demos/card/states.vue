<script setup lang="ts">
import { ref } from 'vue'
import { VtCard } from '@vuetique/ui'

const loading = ref(true)
const disabled = ref(false)
</script>

<template>
  <div class="wrap">
    <div class="controls">
      <label class="toggle"><input v-model="loading" type="checkbox" /> loading</label>
      <label class="toggle"><input v-model="disabled" type="checkbox" /> disabled</label>
    </div>
    <VtCard
      :loading="loading"
      :disabled="disabled"
      title="同步订单"
      subtitle="订单 #1024"
      text="loading 在卡片顶部显示 2px 进度条；disabled 降低内容不透明度并移除指针交互。"
    />
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 420px;
}
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}
</style>
