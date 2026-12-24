<script setup>
import { ref, computed } from 'vue'
import { VtFileInput } from '@vuetique/ui'
const file = ref(null)

const fileSize = computed(() => {
  const size = file.value?.size ?? 0
  if (!size) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`

  return `${(size / (1024 * 1024)).toFixed(2)} MB`
})
</script>

<template>
  <VtFileInput v-model="file" label="File input" :messages="fileSize ? [fileSize] : []" />
</template>
