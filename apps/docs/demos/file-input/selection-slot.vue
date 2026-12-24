<script setup>
import { ref } from 'vue'
import { VtFileInput } from '@vuetique/ui'
const files = ref([])
</script>

<template>
  <VtFileInput
    v-model="files"
    multiple
    chips
    placeholder="Upload your documents"
    label="File input"
    prepend-icon="tabler-paperclip"
  />
</template>
