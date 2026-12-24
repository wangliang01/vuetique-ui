<script setup>
import { ref } from 'vue'
import { VtCol, VtResponsive, VtRow, VtSlider, VtTextField } from '@vuetique/ui'
const redColorValue = ref(161)
const greenColorValue = ref(105)
const blueColorValue = ref(225)
</script>

<template>
  <VtResponsive
    :style="{ background: `rgb(${redColorValue}, ${greenColorValue}, ${blueColorValue})` }"
    height="150px"
  />

  <VtRow class="mt-5">
    <VtCol cols="12">
      <!-- R -->
      <div class="d-flex justify-space-between">
        <VtSlider v-model="redColorValue" :max="255" :step="1" prepend-icon="tabler-letter-r" />

        <VtTextField
          v-model="redColorValue"
          type="number"
          placeholder="10"
          :max="255"
          style="max-inline-size: 5rem"
        />
      </div>
    </VtCol>

    <VtCol cols="12">
      <!-- G -->
      <div class="d-flex justify-space-between">
        <VtSlider v-model="greenColorValue" :max="255" :step="1" prepend-icon="tabler-letter-g" />

        <VtTextField
          v-model="greenColorValue"
          type="number"
          placeholder="20"
          :max="255"
          style="max-inline-size: 5rem"
        />
      </div>
    </VtCol>

    <VtCol cols="12">
      <!-- B -->
      <div class="d-flex justify-space-between">
        <VtSlider v-model="blueColorValue" :max="255" :step="1" prepend-icon="tabler-letter-b" />
        <VtTextField
          v-model="blueColorValue"
          type="number"
          placeholder="30"
          :max="255"
          style="max-inline-size: 5rem"
        />
      </div>
    </VtCol>
  </VtRow>
</template>
