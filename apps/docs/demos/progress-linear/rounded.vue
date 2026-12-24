<script setup>
import { VtProgressLinear } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-y">
    <VtProgressLinear model-value="78" height="8" color="primary" :rounded="false" />

    <VtProgressLinear model-value="20" color="primary" height="20" :rounded="false" />

    <VtProgressLinear model-value="33" height="20" color="primary" :rounded="false" />
  </div>
</template>
