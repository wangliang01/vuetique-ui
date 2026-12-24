<script setup>
import { VtTextarea, VtRow, VtCol } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol cols="12" sm="6">
      <VtTextarea
        label="Default"
        rows="2"
        placeholder="Placeholder Text"
        variant="outlined"
        density="comfortable"
        hide-details="auto"
      />
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtTextarea
        label="Solo"
        placeholder="Placeholder Text"
        rows="2"
        variant="solo"
        density="comfortable"
        hide-details="auto"
      />
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtTextarea
        label="Filled"
        rows="2"
        placeholder="Placeholder Text"
        variant="filled"
        density="comfortable"
        hide-details="auto"
      />
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtTextarea
        label="Outlined"
        rows="2"
        placeholder="Placeholder Text"
        variant="outlined"
        density="comfortable"
        hide-details="auto"
      />
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtTextarea
        label="Underlined"
        rows="2"
        placeholder="Placeholder Text"
        variant="underlined"
        density="comfortable"
        hide-details="auto"
      />
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtTextarea
        label="Plain"
        rows="2"
        placeholder="Placeholder Text"
        variant="plain"
        density="comfortable"
        hide-details="auto"
      />
    </VtCol>
  </VtRow>
</template>
