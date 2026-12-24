<script setup>
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const isSnackbarFadeVisible = ref(false)
const isSnackbarScaleVisible = ref(false)
const isSnackbarScrollReverseVisible = ref(false)
</script>

<template>
  <div class="demo-space-x">
    <!-- fade -->
    <VtBtn @click="isSnackbarFadeVisible = true"> fade snackbar </VtBtn>

    <VtSnackbar v-model="isSnackbarFadeVisible" transition="fade-transition" location="top start">
      I'm a fade transition snackbar.
    </VtSnackbar>

    <!-- scale -->
    <VtBtn @click="isSnackbarScaleVisible = true"> Scale snackbar </VtBtn>

    <VtSnackbar
      v-model="isSnackbarScaleVisible"
      transition="scale-transition"
      location="bottom end"
    >
      I'm a scale transition snackbar.
    </VtSnackbar>

    <!-- scroll y reverse -->
    <VtBtn @click="isSnackbarScrollReverseVisible = true"> scroll y reverse </VtBtn>

    <VtSnackbar
      v-model="isSnackbarScrollReverseVisible"
      transition="scroll-y-reverse-transition"
      location="top end"
    >
      I'm a scroll y reverse transition snackbar.
    </VtSnackbar>
  </div>
</template>
