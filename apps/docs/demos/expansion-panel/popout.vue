<script setup>
import {
  VtExpansionPanel,
  VtExpansionPanelText,
  VtExpansionPanelTitle,
  VtExpansionPanels
} from '@vuetique/ui'
</script>

<template>
  <VtExpansionPanels variant="popout">
    <VtExpansionPanel v-for="item in 4" :key="item">
      <VtExpansionPanelTitle>Popout {{ item }}</VtExpansionPanelTitle>
      <VtExpansionPanelText>
        Cupcake ipsum dolor sit amet. Candy canes cheesecake chocolate bar I love I love jujubes
        gummi bears ice cream. Cheesecake tiramisu toffee cheesecake sugar plum candy canes bonbon
        candy.
      </VtExpansionPanelText>
    </VtExpansionPanel>
  </VtExpansionPanels>
</template>
