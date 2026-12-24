<script setup>
import { VtCol, VtRow } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol cols="12" sm="6">
      <AppTextarea
        label="One row"
        auto-grow
        rows="1"
        row-height="15"
        placeholder="Placeholder Text"
      />
    </VtCol>

    <VtCol cols="12" sm="6">
      <AppTextarea
        auto-grow
        label="Two rows"
        rows="2"
        placeholder="Placeholder Text"
        row-height="20"
      />
    </VtCol>

    <VtCol cols="12" sm="6">
      <AppTextarea
        label="Three rows"
        auto-grow
        rows="3"
        placeholder="Placeholder Text"
        row-height="25"
      />
    </VtCol>

    <VtCol cols="12" sm="6">
      <AppTextarea
        auto-grow
        label="Four rows"
        placeholder="Placeholder Text"
        rows="4"
        row-height="30"
      />
    </VtCol>
  </VtRow>
</template>
