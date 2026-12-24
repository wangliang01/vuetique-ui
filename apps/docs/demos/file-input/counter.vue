<script setup>
import { ref, computed } from 'vue'
import { VtFileInput } from '@vuetique/ui'
const files = ref([])

const formatSize = (size) => {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`

  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

const fileCount = computed(() => {
  if (!files.value.length) return ''
  const size = files.value.reduce((total, file) => total + file.size, 0)

  return `${files.value.length} files (${formatSize(size)})`
})
</script>

<template>
  <VtFileInput
    v-model="files"
    multiple
    label="File input"
    :messages="fileCount ? [fileCount] : []"
  />
</template>
