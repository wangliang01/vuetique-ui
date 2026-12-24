<script setup>
import { VtRow, VtCol, VtSelect } from '@vuetique/ui'

const items = ['Foo', 'Bar', 'Fizz', 'Buzz']
</script>

<template>
  <VtRow>
    <VtCol cols="12" md="6">
      <VtSelect :items="items" label="Select" placeholder="Select Item" />
    </VtCol>
  </VtRow>
</template>
