<script setup>
import { ref } from 'vue'
import { VtBtn, VtIcon, VtSnackbar } from '@vuetique/ui'

const isSnackbarTopStartVisible = ref(false)
const isSnackbarTopVisible = ref(false)
const isSnackbarTopEndVisible = ref(false)
const isSnackbarBottomEndVisible = ref(false)
const isSnackbarBottomVisible = ref(false)
const isSnackbarBottomStartVisible = ref(false)
const isSnackbarEndVisible = ref(false)
const isSnackbarStartVisible = ref(false)
const isSnackbarCenteredVisible = ref(false)
</script>

<template>
  <div class="demo-space-x">
    <!-- top  -->
    <VtBtn icon variant="text" @click="isSnackbarTopVisible = true">
      <VtIcon icon="tabler-arrow-up" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarTopVisible" location="top"> I'm a top snackbar. </VtSnackbar>

    <!-- top end -->
    <VtBtn icon variant="text" @click="isSnackbarTopEndVisible = true">
      <VtIcon icon="tabler-arrow-up-right" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarTopEndVisible" location="top end">
      I'm a top right snackbar.
    </VtSnackbar>

    <!-- center end -->
    <VtBtn icon variant="text" @click="isSnackbarEndVisible = true">
      <VtIcon icon="tabler-arrow-right" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarEndVisible" location="end center">
      I'm a center end snackbar.
    </VtSnackbar>

    <!-- bottom end -->
    <VtBtn icon variant="text" @click="isSnackbarBottomEndVisible = true">
      <VtIcon icon="tabler-arrow-down-right" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarBottomEndVisible" location="bottom end">
      I'm a bottom end snackbar.
    </VtSnackbar>

    <!-- bottom -->
    <VtBtn icon variant="text" @click="isSnackbarBottomVisible = true">
      <VtIcon icon="tabler-arrow-down" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarBottomVisible"> I'm a bottom snackbar. </VtSnackbar>

    <!-- bottom start -->
    <VtBtn icon variant="text" @click="isSnackbarBottomStartVisible = true">
      <VtIcon icon="tabler-arrow-down-left" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarBottomStartVisible" location="bottom start">
      I'm a bottom start snackbar.
    </VtSnackbar>

    <!-- center start -->
    <VtBtn icon variant="text" @click="isSnackbarStartVisible = true">
      <VtIcon icon="tabler-arrow-left" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarStartVisible" location="start center">
      I'm a center start snackbar.
    </VtSnackbar>

    <!-- top start -->
    <VtBtn icon variant="text" @click="isSnackbarTopStartVisible = true">
      <VtIcon icon="tabler-arrow-up-left" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarTopStartVisible" location="top start">
      I'm a top start snackbar.
    </VtSnackbar>

    <!-- center -->
    <VtBtn icon variant="text" @click="isSnackbarCenteredVisible = true">
      <VtIcon icon="tabler-arrows-minimize" />
    </VtBtn>

    <VtSnackbar v-model="isSnackbarCenteredVisible" location="center">
      I'm a center snackbar.
    </VtSnackbar>
  </div>
</template>
