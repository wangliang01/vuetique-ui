<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCard,
  VtCardItem,
  VtCardText,
  VtCardTitle,
  VtCol,
  VtRow,
  VtTab,
  VtTabs,
  VtWindow,
  VtWindowItem
} from '@vuetique/ui'
const navigationTab = ref('Item One')
const navigationTab2 = ref('Item One')

const tabItems = ['Item One', 'Item Two', 'Item Three']

const tabContent =
  'Although cards can support multiple actions, UI controls, and an overflow menu, use restraint and remember that cards...'
</script>

<template>
  <VtRow>
    <VtCol md="6" cols="12">
      <VtCard>
        <VtTabs v-model="navigationTab">
          <VtTab v-for="item in tabItems" :key="item">
            {{ item }}
          </VtTab>
        </VtTabs>

        <!-- tabs content -->
        <VtWindow v-model="navigationTab">
          <VtWindowItem v-for="item in tabItems" :key="item" :value="item">
            <VtCardItem>
              <VtCardTitle>Navigation Card</VtCardTitle>
            </VtCardItem>

            <VtCardText>
              {{ tabContent }}
            </VtCardText>

            <VtCardText>
              <VtBtn>Learn More</VtBtn>
            </VtCardText>
          </VtWindowItem>
        </VtWindow>
      </VtCard>
    </VtCol>

    <VtCol md="6" cols="12">
      <VtCard>
        <VtTabs v-model="navigationTab2" align-tabs="center">
          <VtTab v-for="item in tabItems" :key="item">
            {{ item }}
          </VtTab>
        </VtTabs>

        <!-- tabs content -->
        <VtWindow v-model="navigationTab2">
          <VtWindowItem v-for="item in tabItems" :key="item" :value="item" class="text-center">
            <VtCardItem>
              <VtCardTitle>Navigation Card</VtCardTitle>
            </VtCardItem>

            <VtCardText>{{ tabContent }}</VtCardText>

            <VtCardText>
              <VtBtn>Learn More</VtBtn>
            </VtCardText>
          </VtWindowItem>
        </VtWindow>
      </VtCard>
    </VtCol>
  </VtRow>
</template>
