<script setup>
import { ref } from 'vue'
import { VtBtn, VtBtnToggle } from '@vuetique/ui'
const toggleExclusive = ref(1)
</script>

<template>
  <VtBtnToggle v-model="toggleExclusive" density="comfortable">
    <VtBtn icon="tabler-align-left" />
    <VtBtn icon="tabler-align-center" />
    <VtBtn icon="tabler-align-right" />
    <VtBtn icon="tabler-align-justified" />
  </VtBtnToggle>
</template>
