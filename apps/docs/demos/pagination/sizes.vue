<script setup lang="ts">
import { ref } from 'vue'
import { VtPagination } from '@vuetique/ui'

const page = ref(3)
</script>

<template>
  <div class="stack">
    <VtPagination v-model="page" :length="6" size="x-small" />
    <VtPagination v-model="page" :length="6" size="small" />
    <VtPagination v-model="page" :length="6" size="default" />
    <VtPagination v-model="page" :length="6" size="large" />
    <VtPagination v-model="page" :length="6" size="x-large" />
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
