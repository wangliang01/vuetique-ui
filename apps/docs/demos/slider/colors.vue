<script setup>
import { ref } from 'vue'
import { VtCol, VtRow, VtSlider } from '@vuetique/ui'
const sliderColorValue = ref(25)
const sliderTrackColorValue = ref(75)
const sliderThumbColorValue = ref(50)
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <div class="text-caption">color</div>
      <VtSlider v-model="sliderColorValue" color="error" />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">track-color</div>
      <VtSlider v-model="sliderTrackColorValue" track-color="error" />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">thumb-color</div>
      <VtSlider v-model="sliderThumbColorValue" thumb-color="error" thumb-label="always" />
    </VtCol>
  </VtRow>
</template>
