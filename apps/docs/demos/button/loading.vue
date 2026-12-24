<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn } from '@vuetique/ui'

const loading = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function submit() {
  loading.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (loading.value = false), 1500)
}
</script>

<template>
  <div class="row">
    <VtBtn :loading="loading" prepend-icon="tabler-send" @click="submit">
      {{ loading ? '提交中…' : '提交订单' }}
    </VtBtn>
    <VtBtn loading variant="tonal">保存草稿</VtBtn>
    <VtBtn loading variant="outlined">
      <template #loader>
        <span class="custom-loader" aria-hidden="true" />
      </template>
      自定义 loader
    </VtBtn>
    <span class="hint">loading 时 aria-busy、内容隐藏，可用 loader 插槽替换转圈</span>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
.custom-loader {
  width: 18px;
  height: 18px;
  border: 2px dotted currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
