<script setup>
import { ref } from 'vue'
import { VtIcon, VtRating } from '@vuetique/ui'
const rating = ref(4.5)
</script>

<template>
  <VtRating v-model="rating">
    <template #item="props">
      <VtIcon
        :size="25"
        :color="props.isFilled ? 'success' : 'secondary'"
        class="me-3"
        :icon="props.isFilled ? 'tabler-mood-smile-beam' : 'tabler-mood-sad'"
      />
    </template>
  </VtRating>
</template>
