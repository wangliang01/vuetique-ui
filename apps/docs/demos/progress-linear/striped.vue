<script setup>
import { VtProgressLinear } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-y">
    <VtProgressLinear color="rgb(var(--vx-theme-primary))" model-value="75" striped />

    <VtProgressLinear color="rgb(var(--vx-theme-success))" model-value="55" striped />

    <VtProgressLinear color="rgb(var(--vx-theme-warning))" model-value="35" striped />
  </div>
</template>
