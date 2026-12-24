<script setup>
import { VtChip, VtIcon } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtChip>
      <VtIcon start icon="tabler-user" />
      Account
    </VtChip>

    <VtChip color="primary">
      <VtIcon start icon="tabler-star" />
      Premium
    </VtChip>

    <VtChip color="secondary">
      <VtIcon start icon="tabler-cake" />
      1 Year
    </VtChip>

    <VtChip color="success">
      <VtIcon start icon="tabler-bell" />
      Notification
    </VtChip>

    <VtChip color="info">
      <VtIcon start icon="tabler-messages" />
      Message
    </VtChip>

    <VtChip color="warning">
      <VtIcon start icon="tabler-alert-triangle" />
      Warning
    </VtChip>

    <VtChip color="error">
      <VtIcon start icon="tabler-alert-circle" />
      Error
    </VtChip>
  </div>
</template>
