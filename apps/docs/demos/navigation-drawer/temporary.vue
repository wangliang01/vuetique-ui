<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtList, VtListItem, VtNavigationDrawer } from '@vuetique/ui'

const open = ref(false)
const active = ref<unknown[]>(['dashboard'])
</script>

<template>
  <div class="row">
    <VtBtn prepend-icon="tabler-menu-2" @click="open = true">打开临时抽屉</VtBtn>

    <VtNavigationDrawer
      v-model="open"
      temporary
      :width="280"
      aria-label="临时导航"
      @click="open = false"
    >
      <VtList v-model:selected="active" nav>
        <VtListItem value="dashboard" title="仪表盘" prepend-icon="tabler-layout-dashboard" />
        <VtListItem value="orders" title="订单" prepend-icon="tabler-shopping-cart" />
        <VtListItem value="customers" title="客户" prepend-icon="tabler-users" />
        <VtListItem value="settings" title="设置" prepend-icon="tabler-settings" />
      </VtList>
    </VtNavigationDrawer>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
