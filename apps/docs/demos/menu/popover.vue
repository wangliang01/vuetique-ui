<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCard,
  VtCardActions,
  VtAvatar,
  VtCardText,
  VtDivider,
  VtList,
  VtListItem,
  VtMenu
} from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'

const menu = ref(false)
</script>

<template>
  <VtMenu v-model="menu" location="top">
    <template #activator="{ props }">
      <VtBtn v-bind="props"> Menu as Popover </VtBtn>
    </template>

    <VtCard max-width="300">
      <VtList>
        <VtListItem title="John Leider" subtitle="Founder of Vuetify" class="mx-0">
          <template #prepend>
            <VtAvatar :image="avatar1" />
          </template>
        </VtListItem>
      </VtList>

      <VtDivider />

      <VtCardText>
        Gingerbread bear claw cake. Soufflé candy sesame snaps chocolate ice cream cake. Dessert
        candy canes oat cake pudding cupcake. Bear claw sweet wafer bonbon dragée toffee.
      </VtCardText>

      <VtCardActions>
        <IconBtn icon="tabler-heart" />
        <IconBtn icon="tabler-bookmark" />
        <IconBtn icon="tabler-thumb-down" />
      </VtCardActions>
    </VtCard>
  </VtMenu>
</template>
