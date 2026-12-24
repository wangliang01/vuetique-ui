<script setup>
import { VtCol, VtFileInput, VtRow } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol cols="12" sm="6">
      <VtFileInput label="Outlined" />
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtFileInput label="Filled" variant="filled" />
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtFileInput label="Solo" variant="solo" />
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtFileInput label="Plain" variant="plain" />
    </VtCol>
    <VtCol cols="12" sm="6">
      <VtFileInput label="Underlined" variant="underlined" density="default" />
    </VtCol>
  </VtRow>
</template>
