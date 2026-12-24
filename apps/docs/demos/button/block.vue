<script setup>
import { VtBtn, VtCol, VtRow } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol cols="12" sm="6">
      <VtBtn block> Block Button </VtBtn>
    </VtCol>

    <VtCol cols="12" sm="6">
      <VtBtn variant="outlined" block> Block Button </VtBtn>
    </VtCol>
  </VtRow>
</template>
