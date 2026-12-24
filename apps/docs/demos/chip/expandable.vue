<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtChip,
  VtIcon,
  VtList,
  VtListItem,
  VtListItemAction,
  VtListItemSubtitle,
  VtListItemTitle,
  VtMenu
} from '@vuetique/ui'
const isMenuVisible = ref(false)
</script>

<template>
  <VtMenu v-model="isMenuVisible" transition="scale-transition">
    <!-- v-menu activator -->
    <template #activator="{ props }">
      <VtChip v-bind="props"> VueJS </VtChip>
    </template>

    <!-- v-menu list -->
    <VtList>
      <VtListItem>
        <VtListItemTitle class="mb-2"> VueJS </VtListItemTitle>
        <VtListItemSubtitle>The Progressive JavaScript Framework</VtListItemSubtitle>

        <template #append>
          <VtListItemAction class="ms-3">
            <VtBtn
              icon
              variant="text"
              size="x-small"
              color="default"
              @click="isMenuVisible = false"
            >
              <VtIcon size="20" icon="tabler-x" />
            </VtBtn>
          </VtListItemAction>
        </template>
      </VtListItem>
    </VtList>
  </VtMenu>
</template>
