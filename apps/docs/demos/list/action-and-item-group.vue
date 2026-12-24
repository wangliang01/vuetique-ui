<script setup>
import { ref } from 'vue'
import {
  VtCheckbox,
  VtList,
  VtListItem,
  VtListItemAction,
  VtListItemSubtitle,
  VtListItemTitle,
  VtListSubheader
} from '@vuetique/ui'
const selected = ref([])
</script>

<template>
  <VtList
    v-model:selected="selected"
    lines="three"
    density="compact"
    class="action-item-group-list"
  >
    <VtListSubheader>General</VtListSubheader>

    <VtListItem value="notifications">
      <template #prepend>
        <VtListItemAction>
          <VtCheckbox
            :model-value="selected.includes('notifications')"
            color="primary"
            class="mt-1"
          />
        </VtListItemAction>
      </template>

      <VtListItemTitle>Notifications</VtListItemTitle>
      <VtListItemSubtitle
        >Notify me about updates to apps or games that I downloaded</VtListItemSubtitle
      >
    </VtListItem>

    <VtListItem value="sound">
      <template #prepend>
        <VtListItemAction>
          <VtCheckbox :model-value="selected.includes('sound')" color="primary" class="mt-1" />
        </VtListItemAction>
      </template>

      <VtListItemTitle>Sound</VtListItemTitle>
      <VtListItemSubtitle>Auto-update apps at any time. Data charges may apply</VtListItemSubtitle>
    </VtListItem>

    <VtListItem value="widgets">
      <template #prepend>
        <VtListItemAction>
          <VtCheckbox :model-value="selected.includes('widgets')" color="primary" class="mt-1" />
        </VtListItemAction>
      </template>

      <VtListItemTitle>Auto-add widgets</VtListItemTitle>
      <VtListItemSubtitle
        >Automatically add home screen widgets when downloads complete</VtListItemSubtitle
      >
    </VtListItem>
  </VtList>
</template>
