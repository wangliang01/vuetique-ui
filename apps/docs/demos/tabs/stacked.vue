<script setup>
import { ref } from 'vue'
import { VtCard, VtCardText, VtIcon, VtTab, VtTabs, VtWindow, VtWindowItem } from '@vuetique/ui'

const currentTab = ref('tab-1')
const tabItemText =
  'Biscuit cheesecake gingerbread oat cake tiramisu. Marzipan tiramisu jelly-o muffin biscuit jelly cake pie. Chocolate cookie candy croissant brownie cupcake powder cheesecake. Biscuit sesame snaps biscuit topping tiramisu croissant.'
</script>

<template>
  <VtCard>
    <VtTabs v-model="currentTab" grow>
      <VtTab class="flex-column">
        <VtIcon icon="tabler-phone" class="mb-2" />
        <span>Recent</span>
      </VtTab>

      <VtTab class="flex-column">
        <VtIcon icon="tabler-heart" class="mb-2" />
        <span>Favorites</span>
      </VtTab>

      <VtTab class="flex-column">
        <VtIcon icon="tabler-user" class="mb-2" />
        <span>Nearby</span>
      </VtTab>
    </VtTabs>

    <VtCardText>
      <VtWindow v-model="currentTab">
        <VtWindowItem v-for="i in 3" :key="i" :value="`tab-${i}`">
          {{ tabItemText }}
        </VtWindowItem>
      </VtWindow>
    </VtCardText>
  </VtCard>
</template>
