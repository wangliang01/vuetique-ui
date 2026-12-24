<script setup>
import { ref } from 'vue'
import { VtPagination } from '@vuetique/ui'

const xSmallPagination = ref(1)
const smallPagination = ref(2)
const largePagination = ref(3)
</script>

<template>
  <div class="d-flex flex-column gap-6 px-4">
    <VtPagination v-model="xSmallPagination" :length="7" size="small" />
    <VtPagination v-model="smallPagination" :length="7" />
    <VtPagination v-model="largePagination" :length="7" :total-visible="7" size="large" />
  </div>
</template>
