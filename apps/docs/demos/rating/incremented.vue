<script setup>
import { ref } from 'vue'
import { VtRating } from '@vuetique/ui'
const rating = ref(4.5)
</script>

<template>
  <VtRating v-model="rating" color="warning" half-increments hover />
</template>
