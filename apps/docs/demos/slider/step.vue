<script setup>
import { ref } from 'vue'
import { VtSlider } from '@vuetique/ui'
const value = ref(0)
</script>

<template>
  <VtSlider v-model="value" :min="0" :max="1" :step="0.2" thumb-label />
</template>
