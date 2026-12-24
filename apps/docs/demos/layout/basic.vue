<script setup lang="ts">
import { VtLayout, VtMain } from '@vuetique/ui'
</script>

<template>
  <VtLayout has-bg class="demo-layout">
    <VtMain>
      <div class="demo-content">
        <h3 class="demo-title">页面内容</h3>
        <p class="demo-text">
          VtLayout 提供相对定位的弹性容器与可选的页面背景；VtMain 承接主内容，默认开启内部滚动。
        </p>
        <p class="demo-text">
          在整页场景下给 VtLayout 加上 <code>full-height</code>，高度链会撑满 100vh / 100dvh。
        </p>
      </div>
    </VtMain>
  </VtLayout>
</template>

<style scoped>
.demo-layout {
  width: 100%;
  height: 220px;
  overflow: hidden;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-lg);
}

.demo-content {
  display: grid;
  gap: 8px;
  padding: 20px;
}

.demo-title {
  margin: 0;
  font-size: var(--vt-typography-h5-size);
  line-height: var(--vt-typography-h5-line-height);
}

.demo-text {
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: var(--vt-typography-body-2-size);
  line-height: var(--vt-typography-body-2-line-height);
}
</style>
