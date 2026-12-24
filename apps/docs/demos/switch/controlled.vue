<script setup lang="ts">
import { ref } from 'vue'
import { VtSwitch } from '@vuetique/ui'

const dark = ref(false)
</script>

<template>
  <div class="stack">
    <div class="row">
      <VtSwitch v-model="dark" label="深色模式" />
      <span class="hint">当前：{{ dark ? '开' : '关' }}</span>
    </div>
    <button type="button" class="btn" @click="dark = !dark">
      外部按钮切换（{{ dark ? '→ 关' : '→ 开' }}）
    </button>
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
  gap: 12px;
}
.hint {
  font-size: 14px;
  color: var(--vp-c-text-2);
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
