<script setup>
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const isDefaultSnackbarVisible = ref(false)
const isTonalSnackbarVisible = ref(false)
const isTextSnackbarVisible = ref(false)
const isOutlinedSnackbarVisible = ref(false)
const isFlatSnackbarVisible = ref(false)
</script>

<template>
  <div class="demo-space-x">
    <!-- Default toggle btn -->
    <VtBtn @click="isDefaultSnackbarVisible = true"> Default </VtBtn>

    <!-- Default snackbar -->
    <VtSnackbar v-model="isDefaultSnackbarVisible" location="top start">
      Jelly chocolate bar candy canes apple pie.
    </VtSnackbar>

    <!-- tonal toggle btn -->
    <VtBtn @click="isTonalSnackbarVisible = true"> tonal </VtBtn>

    <!-- tonal snackbar -->
    <VtSnackbar v-model="isTonalSnackbarVisible" location="top end" variant="tonal">
      Ice cream cake candy canes.
    </VtSnackbar>

    <!-- Text toggle btn -->
    <VtBtn @click="isTextSnackbarVisible = true"> Text </VtBtn>

    <!-- Text snackbar -->
    <VtSnackbar v-model="isTextSnackbarVisible" location="end center" variant="text">
      Pie icing biscuit soufflé liquorice topping.
    </VtSnackbar>

    <!-- Outline toggle btn -->
    <VtBtn @click="isOutlinedSnackbarVisible = true"> Outlined </VtBtn>

    <!-- Outline snackbar -->
    <VtSnackbar
      v-model="isOutlinedSnackbarVisible"
      location="bottom end"
      variant="outlined"
      color="error"
    >
      Oat cake caramels sesame snaps candy.
    </VtSnackbar>

    <!-- flat toggle btn -->
    <VtBtn @click="isFlatSnackbarVisible = true"> Flat </VtBtn>

    <!-- flat snackbar -->
    <VtSnackbar
      v-model="isFlatSnackbarVisible"
      location="bottom start"
      variant="flat"
      color="error"
    >
      Oat cake caramels sesame snaps candy.
    </VtSnackbar>
  </div>
</template>
