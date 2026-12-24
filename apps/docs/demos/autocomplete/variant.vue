<script setup>
import { VtAutocomplete, VtCol, VtRow } from '@vuetique/ui'

const items = ['California', 'Colorado', 'Florida', 'Georgia', 'Texas', 'Wyoming']
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <VtAutocomplete label="Autocomplete" :items="items" placeholder="Select State" />
    </VtCol>
  </VtRow>
</template>
