<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtBtnToggle } from '@vuetique/ui'

const align = ref(1)
const icons = [
  { icon: 'tabler-align-left', label: '左对齐' },
  { icon: 'tabler-align-center', label: '居中' },
  { icon: 'tabler-align-justified', label: '两端对齐' },
  { icon: 'tabler-align-right', label: '右对齐' }
]
</script>

<template>
  <div class="stack">
    <div class="preview-row">
      <VtBtnToggle v-model="align" density="comfortable" aria-label="文本对齐">
        <VtBtn v-for="item in icons" :key="item.icon" :icon="item.icon" :aria-label="item.label" />
      </VtBtnToggle>
      <span class="hint">当前选中：{{ icons[align]?.label ?? '无' }}</span>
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
