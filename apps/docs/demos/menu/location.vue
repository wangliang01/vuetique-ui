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
    <VtMenu location="top">
      <template #activator="{ props }">
        <VtBtn v-bind="props"> Top </VtBtn>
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

    <VtMenu location="bottom">
      <template #activator="{ props }">
        <VtBtn v-bind="props"> Bottom </VtBtn>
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

    <VtMenu location="start">
      <template #activator="{ props }">
        <VtBtn v-bind="props"> Start </VtBtn>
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

    <VtMenu location="end">
      <template #activator="{ props }">
        <VtBtn v-bind="props"> End </VtBtn>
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
