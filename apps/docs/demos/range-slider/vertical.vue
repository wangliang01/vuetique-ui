<script setup>
import { ref } from 'vue'
import { VtRangeSlider } from '@vuetique/ui'
const sliderValues = ref([20, 40])
</script>

<template>
  <VtRangeSlider v-model="sliderValues" direction="vertical" />
</template>
