<script setup>
import { ref } from 'vue'
import { VtSlider } from '@vuetique/ui'
const value = ref(10)
</script>

<template>
  <VtSlider v-model="value" direction="vertical" />
</template>
