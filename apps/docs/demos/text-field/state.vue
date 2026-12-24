<script setup>
import { VtCol, VtRow } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol>
      <AppTextField label="Disabled" placeholder="Placeholder Text" disabled />
    </VtCol>

    <VtCol cols="12">
      <AppTextField placeholder="Placeholder Text" label="Readonly" readonly />
    </VtCol>
  </VtRow>
</template>
