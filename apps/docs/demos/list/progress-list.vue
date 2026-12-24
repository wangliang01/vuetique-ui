<script setup>
import {
  VtAvatar,
  VtDivider,
  VtList,
  VtListItem,
  VtListItemSubtitle,
  VtListItemTitle,
  VtProgressLinear
} from '@vuetique/ui'
const languageProgress = [
  {
    avatar: 'tabler-brand-react',
    title: 'React is a JavaScript library for building user interfaces',
    language: 'react',
    amount: 90
  },
  {
    avatar: 'tabler-brand-bootstrap',
    title: 'Bootstrap is an open source toolkit',
    language: 'bootstrap',
    amount: 80
  },
  {
    avatar: 'tabler-brand-vue',
    title: 'Vue.js is the Progressive JavaScript Framework',
    language: 'vue',
    amount: 65
  },
  {
    avatar: 'tabler-brand-angular',
    title: 'Angular implements Functional Programming concepts',
    language: 'angular',
    amount: 75
  },
  {
    avatar: 'tabler-brand-javascript',
    title: 'JavaScript is the programming language of the Web',
    language: 'javascript',
    amount: 70
  }
]

const resolveStatusColor = {
  react: 'info',
  bootstrap: 'primary',
  vue: 'success',
  angular: 'error',
  javascript: 'warning'
}
</script>

<template>
  <VtList lines="two" class="border">
    <template v-for="(progress, index) of languageProgress" :key="progress.language">
      <VtListItem>
        <template #prepend>
          <VtAvatar
            size="36"
            :rounded="true"
            variant="tonal"
            :icon="progress.avatar"
            :color="resolveStatusColor[progress.language]"
          />
        </template>

        <VtListItemTitle>
          {{ progress.title }}
        </VtListItemTitle>

        <VtListItemSubtitle class="mt-2">
          <VtProgressLinear
            height="6"
            :model-value="progress.amount"
            :color="resolveStatusColor[progress.language]"
          />
        </VtListItemSubtitle>
      </VtListItem>

      <VtDivider v-if="index !== languageProgress.length - 1" />
    </template>
  </VtList>
</template>
