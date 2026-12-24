<script setup>
import { ref } from 'vue'
import { VtCard, VtCardText, VtTab, VtTabs, VtWindow, VtWindowItem } from '@vuetique/ui'

const currentTab = ref('item1')
const tabItemText = 'hortbread chocolate bar marshmallow bear claw tiramisu chocolate cookie wafer.'
</script>

<template>
  <VtCard>
    <VtTabs v-model="currentTab">
      <VtTab v-for="i in 10" :key="i"> Item {{ i }} </VtTab>
    </VtTabs>

    <VtCardText>
      <VtWindow v-model="currentTab">
        <VtWindowItem v-for="i in 10" :key="i" :value="`item${i}`">
          {{ tabItemText }}
        </VtWindowItem>
      </VtWindow>
    </VtCardText>
  </VtCard>
</template>
