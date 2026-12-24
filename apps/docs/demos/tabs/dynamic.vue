<script setup>
import { ref, watch } from 'vue'
import { VtBtn, VtCard, VtCardText, VtTab, VtTabs } from '@vuetique/ui'

const totalTabs = ref(3)
const currentTab = ref(0)

watch(totalTabs, (newValue) => {
  currentTab.value = newValue - 1
})
</script>

<template>
  <VtCard>
    <VtTabs v-model="currentTab">
      <VtTab v-for="n in totalTabs" :key="n" :value="n"> Tab {{ n }} </VtTab>
    </VtTabs>

    <!-- buttons -->
    <VtCardText class="text-center d-flex items-center gap-y-2 flex-wrap">
      <VtBtn
        :disabled="!totalTabs"
        class="me-4"
        :variant="!totalTabs ? 'tonal' : undefined"
        @click="totalTabs--"
      >
        Remove Tab
      </VtBtn>

      <VtBtn @click="totalTabs++"> Add Tab </VtBtn>
    </VtCardText>
  </VtCard>
</template>
