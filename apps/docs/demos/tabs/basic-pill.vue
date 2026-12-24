<script setup>
import { ref } from 'vue'
import { VtCard, VtCardText, VtTab, VtTabs, VtWindow, VtWindowItem } from '@vuetique/ui'

const currentTab = ref('window1')
const tabItemContent =
  'Candy canes donut chupa chups candy canes lemon drops oat cake wafer. Cotton candy candy canes marzipan carrot cake. Sesame snaps lemon drops candy marzipan donut brownie tootsie roll. Icing croissant bonbon biscuit gummi bears. Pudding candy canes sugar plum cookie chocolate cake powder croissant.'
</script>

<template>
  <VtTabs v-model="currentTab" class="v-tabs-pill">
    <VtTab>Tab One</VtTab>
    <VtTab>Tab Two</VtTab>
    <VtTab>Tab Three</VtTab>
  </VtTabs>

  <VtCard class="mt-5">
    <VtCardText>
      <VtWindow v-model="currentTab">
        <VtWindowItem v-for="item in 3" :key="`window${item}`">
          {{ tabItemContent }}
        </VtWindowItem>
      </VtWindow>
    </VtCardText>
  </VtCard>
</template>
