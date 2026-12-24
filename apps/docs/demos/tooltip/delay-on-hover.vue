<script setup>
import { VtBtn, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <!-- Delay on open -->
  <VtBtn variant="outlined">
    <span>Open Delay On Hover</span>
    <VtTooltip open-delay="500" location="top" activator="parent">
      <span>Open Delay On Hover</span>
    </VtTooltip>
  </VtBtn>
</template>
