<script setup>
import { ref } from 'vue'
import { VtRating } from '@vuetique/ui'
const rating = ref(4)

const ratingColors = ['primary', 'secondary', 'success', 'info', 'warning', 'error']
</script>

<template>
  <div class="d-flex flex-column">
    <VtRating v-for="color in ratingColors" :key="color" v-model="rating" :color="color" />
  </div>
</template>
