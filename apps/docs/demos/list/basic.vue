<script setup>
import { VtList, VtListItem } from '@vuetique/ui'
const items = [
  'Cras justo odio',
  'Dapibus ac facilisis in',
  'Morbi leo risus',
  'Porta ac consectetur ac'
]
</script>

<template>
  <VtList>
    <VtListItem v-for="item in items" :key="item" :title="item" :value="item" />
  </VtList>
</template>
