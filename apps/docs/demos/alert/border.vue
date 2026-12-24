<script setup>
import { VtAlert } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-y">
    <VtAlert color="primary" variant="tonal" class="border-t border-primary">
      Good Morning! Start your day with some alerts.
    </VtAlert>

    <VtAlert color="secondary" variant="tonal" class="border-e border-secondary">
      Good Morning! Start your day with some alerts.
    </VtAlert>

    <VtAlert color="success" variant="tonal" class="border-b border-success">
      Good Morning! Start your day with some alerts.
    </VtAlert>

    <VtAlert color="info" variant="tonal" class="border-s border-info">
      Good Morning! Start your day with some alerts.
    </VtAlert>
  </div>
</template>
