<script setup>
import { ref } from 'vue'
import { VtCol, VtRow, VtCombobox } from '@vuetique/ui'

const selectedItem = ref(['Programming'])

const items = ['Programming', 'Design', 'Vue', 'Vuetify']
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <VtCombobox
        v-model="selectedItem"
        :items="items"
        multiple
        placeholder="deployment"
        label="Combobox"
      />
    </VtCol>
  </VtRow>
</template>
