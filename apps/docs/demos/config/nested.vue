<script setup lang="ts">
import { ref } from 'vue'
import { VtConfigProvider } from '@vuetique/core'
import { VtSelect } from '@vuetique/ui'

const value = ref('')
const items = [
  { title: '上海', value: 'shanghai' },
  { title: '北京', value: 'beijing' },
  { title: '成都', value: 'chengdu' }
]
</script>

<template>
  <!-- 可嵌套：内层只覆盖它声明的字段，其余继承外层 -->
  <VtConfigProvider :locale="{ selectPlaceholder: 'Select a city' }" class="outer">
    <VtSelect v-model="value" :items="items" aria-label="外层配置" />
    <VtConfigProvider :locale="{ selectPlaceholder: '请选择城市（内层覆盖）' }">
      <VtSelect v-model="value" :items="items" aria-label="内层配置" />
    </VtConfigProvider>
  </VtConfigProvider>
</template>

<style scoped>
.outer {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
