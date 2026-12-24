<script setup>
import { VtBtn, VtList, VtListItem, VtMenu, VtTooltip } from '@vuetique/ui'
import { mergeProps } from 'vue'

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
  <VtMenu location="top">
    <template #activator="{ props: menuProps }">
      <VtTooltip location="top">
        <template #activator="{ props: tooltipProps }">
          <VtBtn v-bind="mergeProps(menuProps, tooltipProps)"> Dropdown w/ Tooltip </VtBtn>
        </template>
        <span>I am a Tooltip</span>
      </VtTooltip>
    </template>

    <VtList>
      <VtListItem v-for="item in items" :key="item.value" :value="item.value" :title="item.title" />
    </VtList>
  </VtMenu>
</template>
