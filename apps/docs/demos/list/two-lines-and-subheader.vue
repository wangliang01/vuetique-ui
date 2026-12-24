<script setup>
import {
  VtAvatar,
  VtBtn,
  VtDivider,
  VtIcon,
  VtList,
  VtListItem,
  VtListSubheader
} from '@vuetique/ui'
const files = [
  {
    color: 'blue',
    icon: 'tabler-clipboard-text',
    subtitle: 'Jan 20, 2014',
    title: 'Vacation itinerary'
  },
  {
    color: 'amber',
    icon: 'tabler-device-mobile-rotated',
    subtitle: 'Jan 10, 2014',
    title: 'Kitchen remodel'
  }
]

const folders = [
  {
    subtitle: 'Jan 9, 2014',
    title: 'Photos'
  },
  {
    subtitle: 'Jan 17, 2014',
    title: 'Recipes'
  },
  {
    subtitle: 'Jan 28, 2014',
    title: 'Work'
  }
]
</script>

<template>
  <VtList lines="two">
    <VtListSubheader inset> Folders </VtListSubheader>

    <VtListItem
      v-for="folder in folders"
      :key="folder.title"
      :title="folder.title"
      :subtitle="folder.subtitle"
    >
      <template #prepend>
        <VtAvatar color="secondary" variant="tonal">
          <VtIcon :size="22" icon="tabler-folder" />
        </VtAvatar>
      </template>

      <template #append>
        <VtBtn variant="text" color="default" icon="tabler-info-circle" />
      </template>
    </VtListItem>

    <VtDivider inset />

    <VtListSubheader inset> Files </VtListSubheader>

    <VtListItem
      v-for="file in files"
      :key="file.title"
      :title="file.title"
      :subtitle="file.subtitle"
    >
      <template #prepend>
        <VtAvatar color="secondary" variant="tonal">
          <VtIcon :size="22" :icon="file.icon" />
        </VtAvatar>
      </template>

      <template #append>
        <VtBtn variant="text" color="default" icon="tabler-info-circle" />
      </template>
    </VtListItem>
  </VtList>
</template>
