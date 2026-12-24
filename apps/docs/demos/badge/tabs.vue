<script setup>
import { VtBadge, VtTab, VtTabs } from '@vuetique/ui'
const tabs = [
  {
    badge: '3',
    content: 'Item One'
  },
  {
    badge: '1',
    content: 'Item Two'
  },
  {
    badge: '2',
    content: 'Item Three'
  }
]
</script>

<template>
  <VtTabs grow>
    <VtTab v-for="tab in tabs" :key="tab.content" :value="tab.content">
      <VtBadge :content="tab.badge" :offset-x="-18" :offset-y="6">
        {{ tab.content }}
      </VtBadge>
    </VtTab>
  </VtTabs>
</template>
