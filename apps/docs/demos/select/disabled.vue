<script setup lang="ts">
import { ref } from 'vue'
import { VtSelect } from '@vuetique/ui'

const value = ref('shanghai')
const items = [
  { title: '上海', value: 'shanghai' },
  { title: '北京', value: 'beijing' },
  { title: '深圳（暂停服务）', value: 'shenzhen', disabled: true },
  { title: '成都', value: 'chengdu' }
]
</script>

<template>
  <div class="row">
    <VtSelect v-model="value" :items="items" aria-label="可用城市" />
    <VtSelect :items="items" disabled aria-label="整体禁用" />
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
