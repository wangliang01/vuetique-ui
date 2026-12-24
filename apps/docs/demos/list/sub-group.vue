<script setup>
import { ref } from 'vue'
import { VtList, VtListGroup, VtListItem } from '@vuetique/ui'
const open = ref(['Users', 'Admin'])

const admins = [
  ['Management', 'tabler-users'],
  ['Settings', 'tabler-settings']
]

const cruds = [
  ['Create', 'tabler-plus'],
  ['Read', 'tabler-file'],
  ['Update', 'tabler-reload'],
  ['Delete', 'tabler-trash']
]
</script>

<template>
  <VtList v-model:opened="open">
    <VtListItem prepend-icon="tabler-home" title="Home" value="Home" />

    <VtListGroup value="Users">
      <template #activator="{ props }">
        <VtListItem v-bind="props" prepend-icon="tabler-users" title="Users" />
      </template>

      <VtListGroup value="Admin">
        <template #activator="{ props }">
          <VtListItem v-bind="props" title="Admin" />
        </template>

        <VtListItem
          v-for="([title, icon], i) in admins"
          :key="i"
          :value="title"
          :title="title"
          :prepend-icon="icon"
        />
      </VtListGroup>

      <VtListGroup value="Actions">
        <template #activator="{ props }">
          <VtListItem v-bind="props" title="Actions" />
        </template>

        <VtListItem
          v-for="([title, icon], i) in cruds"
          :key="i"
          :value="title"
          :title="title"
          :prepend-icon="icon"
        />
      </VtListGroup>
    </VtListGroup>
  </VtList>
</template>
