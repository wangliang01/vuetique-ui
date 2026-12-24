<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtExpansionPanel,
  VtExpansionPanelText,
  VtExpansionPanelTitle,
  VtExpansionPanels
} from '@vuetique/ui'
const openedPanels = ref([])
const items = ref(5)

const all = () => {
  // [...Array(5).keys()] => [0, 1, 2, 3, 4]
  openedPanels.value = [...Array(items.value).keys()]
}

const none = () => {
  openedPanels.value = []
}
</script>

<template>
  <div>
    <div class="mb-4">
      <VtBtn class="me-4" @click="all"> all </VtBtn>

      <VtBtn color="error" @click="none"> none </VtBtn>

      <div class="mt-3"><span class="font-weight-bold">Selected: </span>{{ openedPanels }}</div>
    </div>

    <VtExpansionPanels v-model="openedPanels" multiple>
      <VtExpansionPanel v-for="item in items" :key="item">
        <VtExpansionPanelTitle>Header {{ item }}</VtExpansionPanelTitle>
        <VtExpansionPanelText>
          I love I love jujubes halvah cheesecake cookie macaroon sugar plum. Sugar plum I love bear
          claw marzipan wafer. Wafer sesame snaps danish candy cheesecake carrot cake tootsie roll.
        </VtExpansionPanelText>
      </VtExpansionPanel>
    </VtExpansionPanels>
  </div>
</template>
