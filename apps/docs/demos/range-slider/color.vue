<script setup>
import { ref } from 'vue'
import { VtRangeSlider } from '@vuetique/ui'
const sliderValues = ref([10, 60])
</script>

<template>
  <VtRangeSlider v-model="sliderValues" color="success" />
</template>
