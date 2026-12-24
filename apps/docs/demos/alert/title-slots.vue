<script setup lang="ts">
import { VtAlert, VtAlertTitle } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <VtAlert type="info" title="属性标题" text="title / text 属性是最简写法。" />
    <VtAlert type="success">
      <template #title>插槽标题 <span class="badge">New</span></template>
      <template #text>text 插槽支持任意内联内容。</template>
      <p class="note">默认插槽追加在标题与正文之后。</p>
    </VtAlert>
    <VtAlert type="warning" variant="tonal">
      <VtAlertTitle tag="h3">手动放置 VtAlertTitle</VtAlertTitle>
      <p class="note">在默认插槽里也可以使用 VtAlertTitle，tag 可换成标题标签。</p>
    </VtAlert>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 520px;
}
.note {
  margin: 8px 0 0;
  font-size: var(--vt-font-size-sm);
}
.badge {
  margin-inline-start: 6px;
  padding: 0 6px;
  border-radius: var(--vt-radius-full);
  background: var(--vt-color-success-soft);
  color: var(--vt-color-success);
  font-size: var(--vt-font-size-xs);
  font-weight: var(--vt-font-weight-semibold);
  line-height: 1.5;
}
</style>
