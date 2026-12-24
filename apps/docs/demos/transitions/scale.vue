<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtScaleTransition } from '@vuetique/ui'

const visible = ref(true)
</script>

<template>
  <div class="wrap">
    <VtBtn size="small" @click="visible = !visible">{{ visible ? '收起' : '显示' }}</VtBtn>

    <div class="stage">
      <VtScaleTransition origin="center center">
        <button v-show="visible" type="button" class="action" aria-label="回到顶部">
          <span aria-hidden="true">↑</span>
        </button>
      </VtScaleTransition>
    </div>
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 420px;
}
.stage {
  display: grid;
  place-items: center;
  min-height: 96px;
  border: 1px dashed var(--vt-color-border);
  border-radius: var(--vt-radius-md);
}
.action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: var(--vt-radius-full);
  background: var(--vt-color-primary);
  color: var(--vt-color-on-primary);
  font-size: 20px;
  cursor: pointer;
  box-shadow: var(--vt-shadow-md);
}
</style>
