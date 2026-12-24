<script setup lang="ts">
import { ref } from 'vue'
import { VtConfigProvider } from '@vuetique/core'
import { VtSelect } from '@vuetique/ui'

const box = ref<HTMLElement | null>(null)
const value = ref('')
const items = [
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' },
  { title: '华南 · 深圳', value: 'south' },
  { title: '西南 · 成都', value: 'west' }
]
</script>

<template>
  <div ref="box" class="portal-box">
    <p class="note">
      这个虚线框是自定义 portalContainer：展开后 listbox 的 DOM 挂在这里，而不是 body。
    </p>
    <VtConfigProvider :portal-container="box">
      <VtSelect v-model="value" :items="items" aria-label="选择区域" />
    </VtConfigProvider>
  </div>
</template>

<style scoped>
.portal-box {
  position: relative;
  width: 100%;
  min-height: 230px;
  padding: 16px;
  border: 1px dashed var(--vp-c-brand-1);
  border-radius: 12px;
  background: color-mix(in srgb, var(--vp-c-brand-1) 5%, transparent);
}
.note {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
