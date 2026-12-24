<script setup>
import {
  VtExpansionPanel,
  VtExpansionPanelText,
  VtExpansionPanelTitle,
  VtExpansionPanels
} from '@vuetique/ui'
</script>

<template>
  <VtExpansionPanels variant="accordion" class="expansion-panels-width-border">
    <VtExpansionPanel v-for="item in 4" :key="item" elevation="0">
      <VtExpansionPanelTitle collapse-icon="tabler-minus" expand-icon="tabler-plus">
        Accordion {{ item }}
      </VtExpansionPanelTitle>

      <VtExpansionPanelText>
        Sweet roll ice cream chocolate bar. Ice cream croissant sugar plum I love cupcake
        gingerbread liquorice cake. Bonbon tart caramels marshmallow chocolate cake icing icing
        danish pie.
      </VtExpansionPanelText>
    </VtExpansionPanel>
  </VtExpansionPanels>
</template>
