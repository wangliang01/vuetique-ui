<script setup>
import { VtBtn, VtList, VtListItem, VtMenu } from '@vuetique/ui'
const menusVariant = ['primary', 'secondary', 'success', 'info', 'warning', 'error']

const items = [
  {
    title: 'Option 1',
    value: 'Option 1'
  },
  {
    title: 'Option 2',
    value: 'Option 2'
  },
  {
    title: 'Option 3',
    value: 'Option 3'
  }
]
</script>

<template>
  <div class="demo-space-x">
    <VtMenu v-for="menu in menusVariant" :key="menu">
      <template #activator="{ props }">
        <VtBtn :color="menu" v-bind="props">
          {{ menu }}
        </VtBtn>
      </template>

      <VtList>
        <VtListItem
          v-for="item in items"
          :key="item.value"
          :value="item.value"
          :title="item.title"
        />
      </VtList>
    </VtMenu>
  </div>
</template>
