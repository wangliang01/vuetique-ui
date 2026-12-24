<script setup lang="ts">
import { ref } from 'vue'
import { VtSelect, VtSwitch } from '@vuetique/ui'

const value = ref('east')
const items = [
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' }
]
</script>

<template>
  <div class="row">
    <VtSwitch :default-value="true" aria-label="默认主色" />

    <!-- 在容器上覆盖语义令牌：只影响这个容器里的组件 -->
    <div class="sky">
      <VtSwitch :default-value="true" aria-label="天蓝色开关" />
      <VtSelect v-model="value" :items="items" aria-label="天蓝色选择" />
    </div>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}
.sky {
  --vt-color-primary: #0284c7;
  --vt-color-primary-hover: #0369a1;
  --vt-color-primary-active: #075985;
  --vt-color-focus-ring: #0ea5e9;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 12px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 10px;
}
</style>
