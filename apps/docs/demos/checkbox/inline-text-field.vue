<script setup>
import { ref } from 'vue'
import { VtCheckbox, VtCol, VtRow } from '@vuetique/ui'
const includeFiles = ref(true)
const isInputEnabled = ref(false)
</script>

<template>
  <VtRow>
    <VtCol sm="1" cols="2" class="d-flex align-end">
      <VtCheckbox v-model="includeFiles" />
    </VtCol>

    <VtCol sm="11" cols="10">
      <AppTextField label="Include files" placeholder="Placeholder Text" />
    </VtCol>
  </VtRow>

  <VtRow>
    <VtCol cols="2" sm="1" class="d-flex align-end">
      <VtCheckbox v-model="isInputEnabled" />
    </VtCol>

    <VtCol cols="10" sm="11">
      <AppTextField
        :disabled="!isInputEnabled"
        label="I only work if you check the box"
        placeholder="Placeholder Text"
      />
    </VtCol>
  </VtRow>
</template>
