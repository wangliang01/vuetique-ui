<script setup lang="ts">
import { VtBtn, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtTooltip location="top">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="tonal">content 插槽</VtBtn>
      </template>
      <template #content> <strong>Vuetique UI</strong>：content 插槽可放任意内容 </template>
    </VtTooltip>

    <VtTooltip location="bottom" text="Card Verification Value">
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="outlined">text 属性</VtBtn>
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
