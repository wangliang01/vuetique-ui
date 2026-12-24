<script setup lang="ts">
import { VtSkeletonLoader } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <VtSkeletonLoader type="heading" boilerplate />
    <VtSkeletonLoader type="paragraph" boilerplate />
    <VtSkeletonLoader type="text" color="primary" width="240px" />
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 8px;
  width: 100%;
  max-width: 520px;
}
</style>
