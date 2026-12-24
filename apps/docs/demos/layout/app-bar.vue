<script setup lang="ts">
import { VtAppBar, VtLayout, VtMain, VtToolbarItems } from '@vuetique/ui'
</script>

<template>
  <VtLayout has-bg class="demo-shell">
    <VtAppBar absolute title="后台" color="primary" :elevation="4">
      <template #prepend>
        <button type="button" class="demo-btn demo-btn--on-color">菜单</button>
      </template>
      <template #append>
        <VtToolbarItems>
          <button type="button" class="demo-btn demo-btn--on-color">退出</button>
        </VtToolbarItems>
      </template>
    </VtAppBar>

    <VtMain class="demo-main">
      <div class="demo-content">
        <h3 class="demo-title">顶栏示例</h3>
        <p class="demo-text">
          顶栏固定停靠在顶部或底部；<code>absolute</code> 让它相对父容器定位，适合预览或局部壳子。
        </p>
        <p class="demo-text">
          标题可直接用 <code>title</code> 属性，也可使用 <code>#prepend</code> /
          <code>#title</code> / <code>#append</code> 插槽。
        </p>
      </div>
    </VtMain>

    <VtAppBar absolute location="bottom" flat border title="底部栏">
      <template #append>
        <VtToolbarItems>
          <button type="button" class="demo-btn">帮助</button>
        </VtToolbarItems>
      </template>
    </VtAppBar>
  </VtLayout>
</template>

<style scoped>
.demo-shell {
  position: relative;
  width: 100%;
  height: 280px;
  overflow: hidden;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-lg);
}

.demo-main {
  padding: 72px 8px 68px;
}

.demo-content {
  display: grid;
  gap: 8px;
  padding: 12px;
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

.demo-btn {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  color: var(--vt-color-text);
  font: inherit;
  font-size: var(--vt-typography-body-2-size);
  background: transparent;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  cursor: pointer;
}

.demo-btn--on-color {
  color: inherit;
  border-color: currentColor;
}
</style>
