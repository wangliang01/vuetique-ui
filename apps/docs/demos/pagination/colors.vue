<script setup lang="ts">
import { ref } from 'vue'
import { VtPagination } from '@vuetique/ui'

const page = ref(2)
</script>

<template>
  <div class="stack">
    <VtPagination v-model="page" :length="5" active-color="primary" color="secondary" />
    <VtPagination
      v-model="page"
      :length="5"
      active-color="success"
      color="secondary"
      variant="outlined"
    />
    <VtPagination
      v-model="page"
      :length="5"
      active-color="danger"
      color="secondary"
      variant="flat"
      size="large"
    />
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
