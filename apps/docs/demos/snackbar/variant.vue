<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const flat = ref(false)
const tonal = ref(false)
const outlined = ref(false)
const text = ref(false)
</script>

<template>
  <div class="row">
    <VtSnackbar v-model="flat" color="primary" variant="flat">flat + primary</VtSnackbar>
    <VtSnackbar v-model="tonal" color="success" variant="tonal">tonal + success</VtSnackbar>
    <VtSnackbar v-model="outlined" color="error" variant="outlined">outlined + error</VtSnackbar>
    <VtSnackbar v-model="text" color="warning" variant="text">text + warning</VtSnackbar>

    <VtBtn variant="tonal" @click="flat = true">flat</VtBtn>
    <VtBtn variant="tonal" @click="tonal = true">tonal</VtBtn>
    <VtBtn variant="tonal" @click="outlined = true">outlined</VtBtn>
    <VtBtn variant="tonal" @click="text = true">text</VtBtn>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
