<script setup>
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const isSnackbarVisible = ref(false)
</script>

<template>
  <VtBtn @click="isSnackbarVisible = true"> Open Snackbar </VtBtn>

  <VtSnackbar v-model="isSnackbarVisible" vertical>
    Sugar plum chocolate bar halvah sesame snaps apple pie donut croissant marshmallow. Sweet roll
    donut gummies sesame snaps icing bear claw tiramisu cotton candy.

    <template #actions>
      <VtBtn color="success" @click="isSnackbarVisible = false"> Undo </VtBtn>

      <VtBtn color="error" @click="isSnackbarVisible = false"> Close </VtBtn>
    </template>
  </VtSnackbar>
</template>
