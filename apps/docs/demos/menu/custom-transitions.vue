<script setup>
import { VtBtn, VtList, VtListItem, VtMenu } from '@vuetique/ui'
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
    <VtMenu transition="scale-transition">
      <template #activator="{ props }">
        <VtBtn v-bind="props"> Scale Transition </VtBtn>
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

    <VtMenu transition="slide-x-transition">
      <template #activator="{ props }">
        <VtBtn v-bind="props"> Slide X Transition </VtBtn>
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

    <VtMenu transition="slide-y-transition">
      <template #activator="{ props }">
        <VtBtn v-bind="props"> Slide Y Transition </VtBtn>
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
