<script setup lang="ts">
import { VtBtn, VtMenu } from '@vuetique/ui'

const locations = [
  { label: 'bottom', location: 'bottom' },
  { label: 'bottom end', location: 'bottom end' },
  { label: 'bottom center', location: 'bottom center' },
  { label: 'top', location: 'top' },
  { label: 'start', location: 'start' },
  { label: 'end', location: 'end' }
]
</script>

<template>
  <div class="row">
    <VtMenu v-for="item in locations" :key="item.location" :location="item.location">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="outlined" size="small">{{ item.label }}</VtBtn>
      </template>
      <div class="menu-panel">{{ item.location }} → 浮层</div>
    </VtMenu>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding-top: 120px;
}
.menu-panel {
  padding: 8px 12px;
  font-size: 13px;
  white-space: nowrap;
}
</style>
