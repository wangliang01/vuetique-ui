<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtFadeTransition } from '@vuetique/ui'

const visible = ref(true)
</script>

<template>
  <div class="wrap">
    <VtBtn size="small" @click="visible = !visible">{{ visible ? '隐藏' : '显示' }}</VtBtn>

    <VtFadeTransition>
      <div v-if="visible" class="banner">
        <span class="dot" aria-hidden="true" />
        <span>同步完成：12 条订单已更新</span>
      </div>
    </VtFadeTransition>
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 420px;
}
.banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
  font-size: var(--vt-typography-body-2-size);
  color: var(--vt-color-text);
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: var(--vt-radius-full);
  background: var(--vt-color-success);
}
</style>
