<script setup>
import { ref } from 'vue'
import { VtCol, VtRow } from '@vuetique/ui'
const selectedOption1 = ref('Florida')
const selectedOption2 = ref('Texas')

const states = [
  'Alabama',
  'Alaska',
  'American Samoa',
  'Arizona',
  'Arkansas',
  'California',
  'Colorado',
  'Connecticut',
  'Delaware',
  'District of Columbia',
  'Federated States of Micronesia',
  'Florida',
  'Georgia',
  'Guam'
]
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <AppSelect
        v-model="selectedOption1"
        :items="states"
        label="Select"
        prepend-icon="tabler-map"
        single-line
        placeholder="Select State"
      />
    </VtCol>

    <VtCol cols="12">
      <AppSelect
        v-model="selectedOption2"
        :items="states"
        append-icon="tabler-map"
        label="Select"
        single-line
        placeholder="Select State"
      />
    </VtCol>
  </VtRow>
</template>
