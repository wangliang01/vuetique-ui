<script setup lang="ts">
import { VtBtn, VtMenu } from '@vuetique/ui'

const transitions = [
  { label: 'dialog-transition（默认）', transition: 'dialog-transition' },
  { label: 'scale-transition', transition: 'scale-transition' },
  { label: 'slide-x-transition', transition: 'slide-x-transition' },
  { label: 'slide-y-transition', transition: 'slide-y-transition' },
  { label: 'slide-x-reverse-transition', transition: 'slide-x-reverse-transition' },
  { label: 'slide-y-reverse-transition', transition: 'slide-y-reverse-transition' }
]
</script>

<template>
  <div class="row">
    <VtMenu v-for="item in transitions" :key="item.transition" :transition="item.transition">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal" size="small">{{ item.label }}</VtBtn>
      </template>
      <div class="panel">{{ item.transition }}</div>
    </VtMenu>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.panel {
  padding: 8px 12px;
  font-size: 13px;
  font-family: var(--vp-font-family-mono);
  white-space: nowrap;
}
</style>
