<script setup>
import { ref } from 'vue'
import { VtIcon, VtRangeSlider } from '@vuetique/ui'
const seasons = {
  0: 'Winter',
  1: 'Spring',
  2: 'Summer',
  3: 'Fall'
}

const icons = ['tabler-snowflake', 'tabler-leaf', 'tabler-flame', 'tabler-droplet']

const sliderValues = ref([1, 2])
</script>

<template>
  <VtRangeSlider
    v-model="sliderValues"
    :ticks="seasons"
    min="0"
    max="3"
    :step="1"
    show-ticks="always"
    thumb-label
    tick-size="4"
  >
    <template #thumb-label="{ modelValue }">
      <VtIcon :icon="icons[modelValue]" />
    </template>
  </VtRangeSlider>
</template>
