<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn } from '@vuetique/ui'

const count = ref(0)
</script>

<template>
  <div class="row">
    <VtBtn @click="count++">点击次数：{{ count }}</VtBtn>
    <VtBtn disabled>禁用</VtBtn>
    <span class="hint">默认样式：variant=elevated、color=primary（可用属性覆盖）</span>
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
</style>
