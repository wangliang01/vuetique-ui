<script setup>
import {
  VtExpansionPanel,
  VtExpansionPanelText,
  VtExpansionPanelTitle,
  VtExpansionPanels
} from '@vuetique/ui'
</script>

<template>
  <VtExpansionPanels variant="inset">
    <VtExpansionPanel v-for="item in 4" :key="item">
      <VtExpansionPanelTitle>Inset {{ item }}</VtExpansionPanelTitle>
      <VtExpansionPanelText>
        Chocolate bar sweet roll chocolate cake pastry I love gummi bears pudding chocolate cake. I
        love brownie powder apple pie sugar plum I love cake candy canes wafer. Tiramisu I love oat
        cake oat cake danish icing. Dessert sugar plum sugar plum cookie donut chocolate cake oat
        cake I love gummi bears.
      </VtExpansionPanelText>
    </VtExpansionPanel>
  </VtExpansionPanels>
</template>
