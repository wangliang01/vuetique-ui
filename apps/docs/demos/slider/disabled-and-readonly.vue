<script setup>
import { VtCol, VtRow, VtSlider } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <div class="text-caption">Disabled</div>
      <VtSlider disabled label="Disabled" :model-value="30" />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">Readonly</div>
      <VtSlider readonly label="Readonly" :model-value="30" />
    </VtCol>
  </VtRow>
</template>
