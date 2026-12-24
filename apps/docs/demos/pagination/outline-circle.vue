<script setup>
import { ref } from 'vue'
import { VtPagination } from '@vuetique/ui'

const currentPage = ref(1)
</script>

<template>
  <VtPagination v-model="currentPage" variant="outlined" :length="5" rounded="circle" />
</template>
