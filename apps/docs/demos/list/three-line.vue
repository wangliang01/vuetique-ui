<script setup>
import { VtAvatar, VtDivider, VtList, VtListItem, VtListSubheader } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'

const items = [
  {
    avatar: avatar1,
    title: 'Brunch this weekend?',
    subtitle:
      '<span class="text-primary">Ali Connors</span> &mdash; I\'ll be in your neighborhood doing errands this weekend. Do you want to hang out?'
  },
  {
    avatar: avatar2,
    title: 'Summer BBQ',
    subtitle:
      '<span class="text-primary">to Alex, Scott, Jennifer</span> &mdash; Wish I could come, but I\'m out of town this weekend.'
  },
  {
    avatar: avatar3,
    title: 'Oui oui',
    subtitle:
      '<span class="text-primary">Sandra Adams</span> &mdash; Do you have Paris recommendations? Have you ever been?'
  },
  {
    avatar: avatar4,
    title: 'Birthday gift',
    subtitle:
      '<span class="text-primary">Trevor Hansen</span> &mdash; Have any ideas about what we should get Heidi for her birthday?'
  }
]
</script>

<template>
  <VtList lines="three">
    <VtListSubheader>Today</VtListSubheader>

    <template v-for="(item, index) in items" :key="item.title">
      <VtListItem>
        <template #prepend>
          <VtAvatar :image="item.avatar" />
        </template>

        <template #title>
          {{ item.title }}
        </template>

        <template #subtitle>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div v-html="item.subtitle" />
        </template>
      </VtListItem>

      <VtDivider v-if="index !== items.length - 1" inset />
    </template>
  </VtList>
</template>
