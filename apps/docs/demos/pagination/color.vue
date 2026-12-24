<script setup>
import { ref } from 'vue'
import { VtPagination } from '@vuetique/ui'

const pageSuccess = ref(1)
const pageError = ref(2)
const pageInfo = ref(3)
</script>

<template>
  <div class="d-flex flex-column gap-6">
    <VtPagination v-model="pageSuccess" :length="7" active-color="success" />
    <VtPagination v-model="pageError" :length="7" active-color="error" />
    <VtPagination v-model="pageInfo" :length="7" active-color="info" />
  </div>
</template>
