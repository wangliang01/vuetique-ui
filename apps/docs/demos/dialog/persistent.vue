<script setup>
import { ref } from 'vue'
import { VtBtn, VtCard, VtCardText, VtDialog } from '@vuetique/ui'
const isDialogVisible = ref(false)
</script>

<template>
  <VtDialog v-model="isDialogVisible" persistent width="565">
    <!-- Dialog Activator -->
    <template #activator="{ props }">
      <VtBtn v-bind="props"> Open Dialog </VtBtn>
    </template>

    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isDialogVisible = !isDialogVisible" />

    <!-- Dialog Content -->
    <VtCard title="Use Google's location service?">
      <VtCardText>
        Let Google help apps determine location. This means sending anonymous location data to
        Google, even when no apps are running.
      </VtCardText>

      <VtCardText class="d-flex justify-end gap-3 flex-wrap">
        <VtBtn color="secondary" variant="tonal" @click="isDialogVisible = false"> Disagree </VtBtn>
        <VtBtn @click="isDialogVisible = false"> Agree </VtBtn>
      </VtCardText>
    </VtCard>
  </VtDialog>
</template>
