<script setup lang="ts">
import { ref } from 'vue'
import { VtSlider } from '@vuetique/ui'

const value = ref(30)
</script>

<template>
  <div class="row">
    <!-- prepend-icon / append-icon：图标按钮 -->
    <VtSlider v-model="value" prepend-icon="tabler-minus" append-icon="tabler-plus" label="价格" />
    <!-- prepend / append 插槽：自定义内容 -->
    <VtSlider v-model="value" label="自定义插槽">
      <template #prepend><span class="tag">低</span></template>
      <template #append><span class="tag">高</span></template>
    </VtSlider>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.tag {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
}
</style>
