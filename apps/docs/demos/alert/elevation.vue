<script setup>
import { ref } from 'vue'
import { VtAlert, VtSlider } from '@vuetique/ui'
const alertShadow = ref(5)
</script>

<template>
  <VtSlider
    v-model="alertShadow"
    color="primary"
    :max="24"
    :min="0"
    :step="1"
    thumb-label
    class="mb-2"
  />

  <VtAlert color="primary" :elevation="alertShadow"> I'm an alert with box shadow. </VtAlert>
</template>
