<script setup lang="ts">
import { ref } from 'vue'
import { VtSlider } from '@vuetique/ui'

const value = ref(65)
</script>

<template>
  <div class="row">
    <!-- always：始终显示数值气泡 -->
    <VtSlider v-model="value" thumb-label="always" label="亮度" />
    <!-- 插槽可自定义气泡内容 -->
    <VtSlider v-model="value" thumb-label="always" label="自定义">
      <template #thumb-label="{ modelValue }">{{ modelValue }} %</template>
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
</style>
