<script setup>
import { ref } from 'vue'
import { VtBtn, VtIcon, VtTooltip } from '@vuetique/ui'

const isTooltipVisible = ref(false)
</script>

<template>
  <div class="demo-space-x">
    <VtBtn @click="isTooltipVisible = !isTooltipVisible"> toggle tooltip </VtBtn>

    <VtTooltip :model-value="isTooltipVisible" location="top">
      <template #activator="{ props }">
        <VtIcon v-bind="props" icon="tabler-brand-instagram" />
      </template>
      <span>Programmatic tooltip</span>
    </VtTooltip>
  </div>
</template>
