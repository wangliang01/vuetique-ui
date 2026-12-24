<script setup>
import { VtBtn, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <!-- open on hover -->
    <VtBtn variant="outlined">
      <span>Open On Hover</span>
      <VtTooltip activator="parent" location="top"> Open On Hover </VtTooltip>
    </VtBtn>

    <!-- open on click -->
    <VtBtn variant="outlined" color="primary">
      <span>Open On click</span>

      <VtTooltip open-on-click :open-on-hover="false" location="top" activator="parent">
        Open On click
      </VtTooltip>
    </VtBtn>

    <!-- open on focus -->
    <VtBtn variant="outlined">
      <span>Open On Hover + Focus</span>
      <VtTooltip open-on-focus location="top" activator="parent"> Open On Hover + Focus </VtTooltip>
    </VtBtn>
  </div>
</template>
