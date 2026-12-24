<script setup lang="ts">
import { VtBtn, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtTooltip location="top" text="top（默认）">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">top</VtBtn>
      </template>
    </VtTooltip>
    <VtTooltip location="bottom" text="bottom">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">bottom</VtBtn>
      </template>
    </VtTooltip>
    <VtTooltip location="start" text="start">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">start</VtBtn>
      </template>
    </VtTooltip>
    <VtTooltip location="end" text="end">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">end</VtBtn>
      </template>
    </VtTooltip>
    <VtTooltip location="top start" text="top start">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">top start</VtBtn>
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
