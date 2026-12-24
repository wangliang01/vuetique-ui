<script setup>
import { VtFileInput } from '@vuetique/ui'
const rules = [
  (fileList) =>
    !fileList ||
    !fileList.length ||
    fileList[0].size < 1000000 ||
    'Avatar size should be less than 1 MB!'
]
</script>

<template>
  <VtFileInput
    :rules="rules"
    label="Avatar"
    accept="image/png, image/jpeg, image/bmp"
    placeholder="Pick an avatar"
    prepend-icon="tabler-camera"
  />
</template>
