<script setup lang="ts">
import { ref } from 'vue'
import { VtList, VtListItem, VtNavigationDrawer } from '@vuetique/ui'

const active = ref<unknown[]>(['dashboard'])
</script>

<template>
  <div class="drawer-demo">
    <VtNavigationDrawer :width="240" border aria-label="示例导航">
      <VtList v-model:selected="active" nav>
        <VtListItem value="dashboard" title="仪表盘" prepend-icon="tabler-layout-dashboard" />
        <VtListItem value="orders" title="订单" prepend-icon="tabler-shopping-cart" />
        <VtListItem value="customers" title="客户" prepend-icon="tabler-users" />
        <VtListItem value="settings" title="设置" prepend-icon="tabler-settings" />
      </VtList>
    </VtNavigationDrawer>
    <div class="drawer-demo__body">
      <p>非 temporary 抽屉留在文档流中，默认展开，宽度默认 256px（这里设为 240px）。</p>
      <p>加上 <code>border</code> 会显示四边细边框并去掉阴影。</p>
    </div>
  </div>
</template>

<style scoped>
.drawer-demo {
  display: flex;
  width: 100%;
  max-width: 640px;
  height: 300px;
  overflow: hidden;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
}
.drawer-demo__body {
  flex: 1;
  padding: 16px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--vt-color-text-muted);
}
.drawer-demo__body p {
  margin: 0 0 8px;
}
</style>
