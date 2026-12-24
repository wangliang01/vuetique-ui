<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const bottom = ref(false)
const top = ref(false)
const topEnd = ref(false)
const endCenter = ref(false)
const center = ref(false)
</script>

<template>
  <div class="row">
    <VtSnackbar v-model="bottom">默认在底部居中。</VtSnackbar>
    <VtSnackbar v-model="top" location="top">顶部居中。</VtSnackbar>
    <VtSnackbar v-model="topEnd" location="top end">右上角。</VtSnackbar>
    <VtSnackbar v-model="endCenter" location="end center">右侧居中。</VtSnackbar>
    <VtSnackbar v-model="center" location="center">屏幕正中。</VtSnackbar>

    <VtBtn variant="tonal" @click="bottom = true">bottom</VtBtn>
    <VtBtn variant="tonal" @click="top = true">top</VtBtn>
    <VtBtn variant="tonal" @click="topEnd = true">top end</VtBtn>
    <VtBtn variant="tonal" @click="endCenter = true">end center</VtBtn>
    <VtBtn variant="tonal" @click="center = true">center</VtBtn>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
