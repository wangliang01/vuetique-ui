<script setup>
import { ref } from 'vue'
import { VtRating } from '@vuetique/ui'
const rating = ref(4)
</script>

<template>
  <div class="d-flex flex-column">
    <VtRating v-model="rating" size="x-small" color="warning" />

    <VtRating v-model="rating" size="small" color="warning" />

    <VtRating v-model="rating" size="large" color="warning" />
  </div>
</template>
