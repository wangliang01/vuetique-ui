<script setup lang="ts">
import { VtBtn, VtMenu } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtMenu location="bottom end" :width="220" :offset="12" content-class="demo-menu-elevated">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="outlined">width / offset / content-class</VtBtn>
      </template>
      <div class="panel">
        <strong>宽度 220、间距 12px</strong>
        <p>content-class 用来追加自定义类名，这里加了一圈强调边框。</p>
      </div>
    </VtMenu>

    <VtMenu location="bottom start" :max-width="380" :min-width="260" offset="16 8">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="outlined">max-width / min-width</VtBtn>
      </template>
      <div class="panel">
        <strong>min-width 260 · max-width 380</strong>
        <p>offset 传两个值时依次是 mainAxis（沿弹出方向）与 crossAxis（垂直于弹出方向）。</p>
      </div>
    </VtMenu>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.panel {
  padding: 10px 12px;
  font-size: 13px;
  line-height: 1.6;
}
.panel strong {
  color: var(--vt-color-text);
}
.panel p {
  margin: 4px 0 0;
  color: var(--vt-color-text-muted);
}
</style>

<style>
/* content-class 落在浮层根元素上，作用域样式选不到，这里用全局唯一类名 */
.demo-menu-elevated {
  border-color: var(--vt-color-primary);
  box-shadow: var(--vt-elevation-8);
}
</style>
