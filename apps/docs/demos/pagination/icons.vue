<script setup>
import { ref } from 'vue'
import { VtPagination } from '@vuetique/ui'

const currentPage = ref(1)
</script>

<template>
  <VtPagination
    v-model="currentPage"
    :length="5"
    prev-icon="tabler-caret-left"
    next-icon="tabler-caret-right"
  />
</template>
