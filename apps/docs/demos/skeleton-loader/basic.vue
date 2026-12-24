<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtSkeletonLoader } from '@vuetique/ui'

const loading = ref(true)
</script>

<template>
  <div class="stack">
    <VtBtn size="small" variant="tonal" @click="loading = !loading">
      {{ loading ? '显示内容' : '重新加载' }}
    </VtBtn>
    <VtSkeletonLoader :loading="loading" type="card" width="320px">
      <p>加载完成后的真实内容。</p>
    </VtSkeletonLoader>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  width: 100%;
  max-width: 520px;
}
</style>
