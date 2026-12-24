<script setup>
import { ref } from 'vue'
import { VtCard, VtCardText, VtTab, VtTabs, VtWindow, VtWindowItem } from '@vuetique/ui'

const currentTab = ref('Appetizers')

const items = ['Appetizers', 'Entrees', 'Deserts', 'Cocktails']

const tabItemText =
  'hortbread chocolate bar marshmallow bear claw tiramisu chocolate cookie wafer. Gummies sweet brownie brownie marshmallow chocolate cake pastry. Topping macaroon shortbread liquorice dragée macaroon.'
</script>

<template>
  <VtCard>
    <VtTabs v-model="currentTab" grow>
      <VtTab v-for="item in items" :key="item">
        {{ item }}
      </VtTab>
    </VtTabs>

    <VtCardText>
      <VtWindow v-model="currentTab">
        <VtWindowItem v-for="item in items" :key="item" :value="item">
          {{ tabItemText }}
        </VtWindowItem>
      </VtWindow>
    </VtCardText>
  </VtCard>
</template>
