<script setup>
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const isSnackbarVisible = ref(false)
</script>

<template>
  <VtBtn @click="isSnackbarVisible = true"> Open Snackbar </VtBtn>

  <!-- Snackbar -->
  <VtSnackbar v-model="isSnackbarVisible" multi-line>
    I am a multi-line snackbar. I can have more than one line. This is another line that is quite
    long.

    <template #actions>
      <VtBtn color="error" @click="isSnackbarVisible = false"> Close </VtBtn>
    </template>
  </VtSnackbar>
</template>
