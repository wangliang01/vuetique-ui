<script setup>
import { VtIcon, VtList, VtListItem, VtListItemTitle } from '@vuetique/ui'
const items = [
  {
    text: 'Cupcake sesame snaps dessert marzipan.',
    icon: 'tabler-brand-instagram'
  },
  {
    text: 'Jelly beans jelly-o gummi bears chupa chups marshmallow.',
    icon: 'tabler-brand-facebook'
  },
  {
    text: 'Bonbon macaroon gummies pie jelly',
    icon: 'tabler-brand-twitter'
  }
]
</script>

<template>
  <VtList>
    <VtListItem v-for="(item, i) in items" :key="i" :value="item.text" class="rounded-shaped">
      <template #prepend>
        <VtIcon :icon="item.icon" />
      </template>
      <!-- eslint-disable-next-line vue/no-v-text-v-html-on-component -->
      <VtListItemTitle v-text="item.text" />
    </VtListItem>
  </VtList>
</template>
