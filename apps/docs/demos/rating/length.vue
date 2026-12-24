<script setup>
import { ref } from 'vue'
import { VtRating, VtSlider } from '@vuetique/ui'
const length = ref(5)
const rating = ref(2)
</script>

<template>
  <div class="text-caption">Custom length</div>

  <VtSlider v-model="length" :min="1" :max="7" />

  <VtRating v-model="rating" :length="length" color="warning" />
  <p class="font-weight-medium mb-0">Model: {{ rating }}</p>
</template>
