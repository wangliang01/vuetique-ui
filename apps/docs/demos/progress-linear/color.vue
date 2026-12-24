<script setup>
import { VtProgressLinear } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-y">
    <VtProgressLinear model-value="15" color="primary" />

    <VtProgressLinear model-value="30" color="secondary" />

    <VtProgressLinear model-value="45" color="success" />
  </div>
</template>
