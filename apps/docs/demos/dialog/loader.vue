<script setup>
import { ref, watch } from 'vue'
import { VtBtn, VtCard, VtCardText, VtDialog, VtProgressLinear } from '@vuetique/ui'
const isDialogVisible = ref(false)

watch(isDialogVisible, (value) => {
  if (!value) return
  setTimeout(() => {
    isDialogVisible.value = false
  }, 4000)
})
</script>

<template>
  <!-- Dialog Activator -->
  <VtBtn :disabled="isDialogVisible" @click="isDialogVisible = true"> Start loading </VtBtn>

  <!-- Dialog -->
  <VtDialog v-model="isDialogVisible" width="300">
    <VtCard color="primary" width="300">
      <VtCardText class="pt-3">
        Please stand by
        <VtProgressLinear
          indeterminate
          bg-color="rgba(255, 255, 255, 0.1)"
          :height="8"
          class="mb-0 mt-4"
        />
      </VtCardText>
    </VtCard>
  </VtDialog>
</template>
