<script setup lang="ts">
import { VtAlert, type AlertVariant } from '@vuetique/ui'

const variants: AlertVariant[] = ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain']
</script>

<template>
  <div class="stack">
    <VtAlert
      v-for="variant in variants"
      :key="variant"
      :variant="variant"
      type="info"
      color="primary"
      :title="variant"
      text="同一语义色在不同变体下的外观。"
    />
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
