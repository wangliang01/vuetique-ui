<script setup>
import {
  VtExpansionPanel,
  VtExpansionPanelText,
  VtExpansionPanelTitle,
  VtExpansionPanels
} from '@vuetique/ui'
</script>

<template>
  <VtExpansionPanels multiple>
    <VtExpansionPanel v-for="i in 4" :key="i">
      <VtExpansionPanelTitle> Item {{ i }} </VtExpansionPanelTitle>
      <VtExpansionPanelText>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut
        labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco
        laboris nisi ut aliquip ex ea commodo consequat.
      </VtExpansionPanelText>
    </VtExpansionPanel>
  </VtExpansionPanels>
</template>
