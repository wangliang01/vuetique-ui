<script setup>
import { ref } from 'vue'
import { VtCol, VtRow, VtSlider } from '@vuetique/ui'
const mediaSlider = ref(0)
const alarmSlider = ref(0)
const zoomInOut = ref(10)
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <VtSlider v-model="mediaSlider" prepend-icon="tabler-volume" />
    </VtCol>

    <VtCol cols="12">
      <VtSlider v-model="alarmSlider" append-icon="tabler-alarm" />
    </VtCol>

    <VtCol cols="12">
      <VtSlider v-model="zoomInOut" append-icon="tabler-minus" prepend-icon="tabler-plus" />
    </VtCol>
  </VtRow>
</template>
