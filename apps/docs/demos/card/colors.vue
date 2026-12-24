<script setup lang="ts">
import { VtCard } from '@vuetique/ui'

const colors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const
</script>

<template>
  <div class="grid palette">
    <template v-for="color in colors" :key="color">
      <VtCard :color="color" :title="color" text="elevated 实底" />
      <VtCard variant="tonal" :color="color" :title="color" text="tonal 叠层" />
    </template>
  </div>
</template>

<style scoped>
.palette {
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 16px;
}
</style>
