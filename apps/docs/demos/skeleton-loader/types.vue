<script setup lang="ts">
import { VtSkeletonLoader } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <VtSkeletonLoader type="heading" />
    <VtSkeletonLoader type="paragraph" />
    <VtSkeletonLoader type="list-item-avatar-two-line" />
    <VtSkeletonLoader type="button" />
    <VtSkeletonLoader type="chip" />
    <VtSkeletonLoader type="divider" />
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
