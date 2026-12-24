<script setup>
import {
  VtExpansionPanel,
  VtExpansionPanelText,
  VtExpansionPanelTitle,
  VtExpansionPanels
} from '@vuetique/ui'
</script>

<template>
  <VtExpansionPanels variant="accordion">
    <VtExpansionPanel v-for="item in 4" :key="item">
      <VtExpansionPanelTitle> Accordion {{ item }} </VtExpansionPanelTitle>
      <VtExpansionPanelText>
        Sweet roll ice cream chocolate bar. Ice cream croissant sugar plum I love cupcake
        gingerbread liquorice cake. Bonbon tart caramels marshmallow chocolate cake icing icing
        danish pie.
      </VtExpansionPanelText>
    </VtExpansionPanel>
  </VtExpansionPanels>
</template>
