<script setup lang="ts">
import { ref } from 'vue'
import { VtPagination } from '@vuetique/ui'

const page = ref(3)
</script>

<template>
  <div class="stack">
    <VtPagination v-model="page" :length="6" rounded="circle" active-color="primary" />
    <VtPagination v-model="page" :length="6" rounded="pill" variant="outlined" color="secondary" />
    <VtPagination v-model="page" :length="6" :rounded="false" variant="flat" />
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  justify-items: center;
  width: 100%;
}
</style>
