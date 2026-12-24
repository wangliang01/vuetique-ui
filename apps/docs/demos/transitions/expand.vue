<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtExpandTransition } from '@vuetique/ui'

const open = ref(false)
</script>

<template>
  <div class="wrap">
    <VtBtn size="small" @click="open = !open">{{ open ? '收起' : '展开' }}</VtBtn>

    <VtExpandTransition>
      <div v-show="open" class="panel">
        <p class="panel-title">配送备注</p>
        <p class="panel-text">
          展开过渡先把元素高度收为零，再在下一帧过渡到内容实际高度；收起时反向执行。适合源码抽屉、折叠面板等未知高度的内容。
        </p>
      </div>
    </VtExpandTransition>
  </div>
</template>

<style scoped>
.wrap {
  width: 100%;
  max-width: 420px;
}
.panel {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
}
.panel-title {
  margin: 0 0 8px;
  font-size: var(--vt-typography-h6-size);
  font-weight: var(--vt-font-weight-semibold);
  color: var(--vt-color-text);
}
.panel-text {
  margin: 0;
  font-size: var(--vt-typography-body-2-size);
  line-height: var(--vt-typography-body-2-line-height);
  color: var(--vt-color-text-muted);
}
</style>
