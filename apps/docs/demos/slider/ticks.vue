<script setup>
import { ref } from 'vue'
import { VtCol, VtRow, VtSlider } from '@vuetique/ui'
const value = ref(0)
const fruits = ref(1)

const ticksLabels = {
  0: 'Figs',
  1: 'Lemon',
  2: 'Pear',
  3: 'Apple'
}
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <div class="text-caption">Show ticks when using slider</div>
      <VtSlider v-model="value" :step="10" show-ticks />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">Always show ticks</div>
      <VtSlider v-model="value" :step="10" show-ticks="always" />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">Tick size</div>
      <VtSlider v-model="value" :step="10" show-ticks="always" tick-size="4" />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">Tick labels</div>
      <VtSlider
        v-model="fruits"
        :ticks="ticksLabels"
        :max="3"
        step="1"
        show-ticks="always"
        tick-size="4"
      />
    </VtCol>
  </VtRow>
</template>
