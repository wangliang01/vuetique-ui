<script setup lang="ts">
import { VtTextField } from '@vuetique/ui'

const variants = ['outlined', 'underlined', 'plain', 'solo', 'filled'] as const
</script>

<template>
  <div class="grid">
    <VtTextField
      v-for="variant in variants"
      :key="variant"
      :variant="variant"
      :label="variant"
      :placeholder="`${variant} variant`"
    />
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  width: 100%;
}
</style>
