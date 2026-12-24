<script setup>
import { ref } from 'vue'
import { VtCol, VtRow, VtSlider } from '@vuetique/ui'
const sliderValue = ref(30)
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <VtSlider />
    </VtCol>

    <VtCol cols="12">
      <VtSlider v-model="sliderValue" />
    </VtCol>
  </VtRow>
</template>
