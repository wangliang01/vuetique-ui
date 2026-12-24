<script setup lang="ts">
import { VtChip } from '@vuetique/ui'

const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'error'] as const
</script>

<template>
  <div class="row">
    <VtChip>Default</VtChip>
    <VtChip v-for="color in colors" :key="color" :color="color">{{ color }}</VtChip>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
</style>
