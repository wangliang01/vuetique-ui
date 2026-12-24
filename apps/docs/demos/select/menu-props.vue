<script setup>
import { VtListItem, VtSelect } from '@vuetique/ui'

const items = ['Foo', 'Bar', 'Fizz', 'Buzz']
</script>

<template>
  <VtSelect :items="items" label="Label" placeholder="Select Item">
    <template #menu="{ items: menuItems, selected, select, close }">
      <VtListItem
        v-for="item in menuItems"
        :key="item.raw"
        :title="item.title"
        :active="selected.includes(item.raw)"
        @click="
          () => {
            select(item)
            close()
          }
        "
      />
    </template>
  </VtSelect>
</template>
