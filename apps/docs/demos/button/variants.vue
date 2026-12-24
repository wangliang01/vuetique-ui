<script setup lang="ts">
import { VtBtn } from '@vuetique/ui'

const variants = ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain'] as const
</script>

<template>
  <div class="line">
    <VtBtn v-for="variant in variants" :key="variant" :variant="variant">
      {{ variant }}
    </VtBtn>
  </div>
</template>

<style scoped>
.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
</style>
