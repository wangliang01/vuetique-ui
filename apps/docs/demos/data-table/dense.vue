<script setup>
import { VtDataTable } from '@vuetique/ui'
import data from './datatable'

const headers = [
  {
    title: 'ID',
    sortable: false,
    key: 'id'
  },
  {
    title: 'NAME',
    key: 'fullName'
  },
  {
    title: 'EMAIL',
    key: 'email'
  },
  {
    title: 'DATE',
    key: 'startDate'
  },
  {
    title: 'EXPERIENCE',
    key: 'experience'
  },
  {
    title: 'AGE',
    key: 'age'
  }
]
</script>

<template>
  <VtDataTable :headers="headers" :items="data" density="compact" :items-per-page="5" />
</template>
