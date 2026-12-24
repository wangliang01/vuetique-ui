<script setup lang="ts">
import { VtBtn, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtTooltip open-delay="500" text="悬停 500ms 后才显示">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">open-delay="500"</VtBtn>
      </template>
    </VtTooltip>
    <VtTooltip open-delay="1000" close-delay="200" text="悬停 1000ms 显示，移出 200ms 后隐藏">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">open-delay="1000"</VtBtn>
      </template>
    </VtTooltip>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
