<script setup lang="ts">
import { ref } from 'vue'
import { VtSelect } from '@vuetique/ui'

const value = ref('north')
// 展开状态也可以受控：v-model:open
const open = ref(false)
const items = [
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' },
  { title: '华南 · 深圳', value: 'south' }
]
</script>

<template>
  <div class="stack">
    <VtSelect v-model="value" v-model:open="open" :items="items" aria-label="选择区域" />
    <div class="row">
      <button type="button" class="btn" @click="open = !open">
        {{ open ? '收起下拉' : '外部展开下拉' }}
      </button>
      <span class="hint">value：{{ value }} · open：{{ String(open) }}</span>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  justify-items: start;
}
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}
.btn {
  padding: 6px 12px;
  font-size: 13px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  cursor: pointer;
}
.btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
</style>
