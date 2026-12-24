<script setup>
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const isSnackbarVisible = ref(false)
</script>

<template>
  <VtBtn @click="isSnackbarVisible = true"> Open Snackbar </VtBtn>

  <!-- SnackBar -->
  <VtSnackbar v-model="isSnackbarVisible"> Hello, I'm a snackbar </VtSnackbar>
</template>
