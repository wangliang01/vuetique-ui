<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtBtnToggle } from '@vuetique/ui'

const selected = ref<string[]>(['bold'])
</script>

<template>
  <div class="stack">
    <div class="preview-row">
      <VtBtnToggle
        v-model="selected"
        multiple
        mandatory
        :max="2"
        variant="tonal"
        color="primary"
        aria-label="文本样式"
      >
        <VtBtn value="bold">加粗</VtBtn>
        <VtBtn value="italic">斜体</VtBtn>
        <VtBtn value="underline">下划线</VtBtn>
      </VtBtnToggle>
      <span class="hint">已选：{{ selected.join('、') || '空' }}（最多 2 项）</span>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  width: 100%;
}
.preview-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
