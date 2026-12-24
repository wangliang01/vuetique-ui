<script setup>
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const isSnackbarVisibility = ref(false)
</script>

<template>
  <VtBtn @click="isSnackbarVisibility = true"> Open Snackbar </VtBtn>

  <!-- Snackbar -->
  <VtSnackbar v-model="isSnackbarVisibility">
    Hello, I'm a snackbar with actions.

    <template #actions>
      <VtBtn color="error" @click="isSnackbarVisibility = false"> Close </VtBtn>
    </template>
  </VtSnackbar>
</template>
