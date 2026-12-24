<script setup>
import { ref } from 'vue'
import { VtAlert, VtBtn } from '@vuetique/ui'
const isAlertVisible = ref(true)
</script>

<template>
  <VtAlert v-model="isAlertVisible" closable close-label="Close Alert" color="primary">
    Pudding wafer I love chocolate bar wafer chupa chups wafer. Cake gummies pudding gummies cake.
  </VtAlert>

  <!-- Button -->
  <div class="text-center">
    <VtBtn v-if="!isAlertVisible" @click="isAlertVisible = true"> Reset </VtBtn>
  </div>
</template>
