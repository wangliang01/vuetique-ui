<script setup>
import { ref } from 'vue'
import { VtRangeSlider } from '@vuetique/ui'
const slidersValues = ref([30, 60])
</script>

<template>
  <VtRangeSlider v-model="slidersValues" disabled label="Disabled" />
</template>
