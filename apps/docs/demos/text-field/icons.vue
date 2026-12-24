<script setup>
import { VtCol, VtRow } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <AppTextField label="Prepend" prepend-icon="tabler-map-pin" placeholder="Placeholder Text" />
    </VtCol>

    <VtCol cols="12">
      <AppTextField
        label="Prepend Inner"
        prepend-inner-icon="tabler-map-pin"
        placeholder="Placeholder Text"
      />
    </VtCol>

    <VtCol cols="12">
      <AppTextField label="Append" append-icon="tabler-map-pin" placeholder="Placeholder Text" />
    </VtCol>

    <VtCol cols="12">
      <AppTextField
        label="Append Inner"
        append-inner-icon="tabler-map-pin"
        placeholder="Placeholder Text"
      />
    </VtCol>
  </VtRow>
</template>
