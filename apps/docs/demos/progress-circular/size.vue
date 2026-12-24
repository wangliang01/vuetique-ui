<script setup>
import { VtProgressCircular } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtProgressCircular :size="30" width="3" color="primary" indeterminate />

    <VtProgressCircular :size="40" color="primary" indeterminate />

    <VtProgressCircular :size="50" color="primary" indeterminate />

    <VtProgressCircular :size="60" color="primary" indeterminate />
  </div>
</template>
