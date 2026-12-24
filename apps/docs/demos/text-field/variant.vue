<script setup>
import { VtRow, VtCol, VtTextField } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol cols="12" md="6">
      <VtTextField label="Outlined" variant="outlined" density="comfortable" hide-details="auto" />
    </VtCol>

    <VtCol cols="12" md="6">
      <VtTextField label="Filled" variant="filled" density="comfortable" hide-details="auto" />
    </VtCol>

    <VtCol cols="12" md="6">
      <VtTextField label="Solo" variant="solo" density="comfortable" hide-details="auto" />
    </VtCol>

    <VtCol cols="12" md="6">
      <VtTextField label="Plain" variant="plain" density="comfortable" hide-details="auto" />
    </VtCol>

    <VtCol cols="12" md="6">
      <VtTextField
        label="Underlined"
        variant="underlined"
        density="comfortable"
        hide-details="auto"
      />
    </VtCol>
  </VtRow>
</template>
