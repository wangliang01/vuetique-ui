<script setup>
import { ref, computed } from 'vue'
import { VtFileInput, VtProgressLinear } from '@vuetique/ui'
const file = ref(null)
const loading = computed(() => !file.value?.size)
</script>

<template>
  <VtFileInput v-model="file" label="File input" variant="outlined" />
  <VtProgressLinear v-if="loading" indeterminate color="primary" />
</template>
