<script setup lang="ts">
import { ref } from 'vue'
import { VtConfigProvider } from '@vuetique/core'
import { VtSelect } from '@vuetique/ui'

const value = ref('')
const items = [
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' }
]
</script>

<template>
  <div class="row">
    <!-- 内置默认：请选择 -->
    <VtSelect v-model="value" :items="items" aria-label="默认文案" />
    <!-- ConfigProvider 局部覆盖 locale.selectPlaceholder -->
    <VtConfigProvider :locale="{ selectPlaceholder: 'Pick a region' }">
      <VtSelect v-model="value" :items="items" aria-label="英文文案" />
    </VtConfigProvider>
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
