<script setup>
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const isSnackbarVisible = ref(false)
</script>

<template>
  <VtBtn @click="isSnackbarVisible = true"> Open Snackbar </VtBtn>

  <!-- Snackbar -->
  <VtSnackbar v-model="isSnackbarVisible" :timeout="2000"> My timeout is set to 2000. </VtSnackbar>
</template>
