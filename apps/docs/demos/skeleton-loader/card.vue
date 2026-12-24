<script setup lang="ts">
import { VtSkeletonLoader } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <VtSkeletonLoader type="card" width="320px" elevation="2" />
    <VtSkeletonLoader type="article" width="320px" />
    <VtSkeletonLoader type="card-avatar" width="320px" />
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 520px;
}
</style>
