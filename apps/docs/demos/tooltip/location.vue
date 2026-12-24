<script setup>
import { VtBtn, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtBtn variant="tonal">
      Tooltip on End
      <VtTooltip activator="parent" location="end"> End Tooltip </VtTooltip>
    </VtBtn>

    <VtBtn variant="tonal">
      Tooltip on Start
      <VtTooltip activator="parent" location="start"> Start Tooltip </VtTooltip>
    </VtBtn>

    <VtBtn variant="tonal">
      Tooltip on Top
      <VtTooltip activator="parent" location="top"> Top Tooltip </VtTooltip>
    </VtBtn>

    <VtBtn variant="tonal">
      Tooltip on Bottom
      <VtTooltip activator="parent" location="bottom"> Bottom Tooltip </VtTooltip>
    </VtBtn>
  </div>
</template>
