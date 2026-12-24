<script setup>
import { ref } from 'vue'
import { VtSelect } from '@vuetique/ui'

const selectedOptions = ref(['Alabama'])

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
  <VtSelect
    v-model="selectedOptions"
    :items="states"
    :menu="{ maxHeight: '400' }"
    label="Select"
    multiple
    persistent-hint
    placeholder="Select State"
  />
</template>
