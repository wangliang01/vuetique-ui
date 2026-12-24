<script setup lang="ts">
import { VtDivider } from '@vuetique/ui'
</script>

<template>
  <div class="panel">
    <p>成都配送中心已出库，预计明日 14:00 前送达。</p>
    <VtDivider />
    <p>签收前如需修改地址，可在订单详情页提交变更。</p>
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  gap: 12px;
  width: 100%;
  max-width: 420px;
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-md);
}
.panel p {
  margin: 0;
}
</style>
