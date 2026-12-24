<script setup>
import { ref } from 'vue'
import { VtCard, VtCardText, VtTab, VtTabs, VtWindow, VtWindowItem } from '@vuetique/ui'

const currentTab = ref('item-1')
const tabItemContent =
  'Candy canes donut chupa chups candy canes lemon drops oat cake wafer. Cotton candy candy canes marzipan carrot cake. Sesame snaps lemon drops candy marzipan donut brownie tootsie roll. Icing croissant bonbon biscuit gummi bears. Pudding candy canes sugar plum cookie chocolate cake powder croissant.'
</script>

<template>
  <VtCard>
    <VtTabs v-model="currentTab">
      <VtTab>Tab One</VtTab>
      <VtTab>Tab Two</VtTab>
      <VtTab>Tab Three</VtTab>
    </VtTabs>

    <VtCardText>
      <VtWindow v-model="currentTab">
        <VtWindowItem v-for="item in 3" :key="item" :value="`item-${item}`">
          {{ tabItemContent }}
        </VtWindowItem>
      </VtWindow>
    </VtCardText>
  </VtCard>
</template>
