<script setup>
import { VtChip } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtChip :label="false"> Default </VtChip>

    <VtChip :label="false" color="primary"> Primary </VtChip>

    <VtChip :label="false" color="secondary"> Secondary </VtChip>

    <VtChip :label="false" color="success"> Success </VtChip>

    <VtChip :label="false" color="info"> Info </VtChip>

    <VtChip :label="false" color="warning"> Warning </VtChip>

    <VtChip :label="false" color="error"> Error </VtChip>
  </div>
</template>
