<script setup lang="ts">
import { ref } from 'vue'
import { VtSelect } from '@vuetique/ui'

const city = ref('')
const items = [
  { title: '上海', value: 'shanghai' },
  { title: '北京', value: 'beijing' },
  { title: '成都', value: 'chengdu' }
]
</script>

<template>
  <div class="row">
    <VtSelect v-model="city" :items="items" placeholder="请选择所在城市" aria-label="所在城市" />
    <VtSelect
      v-model="city"
      :items="items"
      placeholder="输入城市名快速定位：试试按 c"
      aria-label="所在城市（另一个）"
    />
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.row :deep(.vt-select-trigger) {
  min-width: 220px;
}
</style>
