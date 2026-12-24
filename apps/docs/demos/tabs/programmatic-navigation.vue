<script setup>
import { ref } from 'vue'
import { VtBtn, VtCard, VtCardText, VtTab, VtTabs, VtWindow, VtWindowItem } from '@vuetique/ui'

const currentTab = ref(1)

const items = ['Appetizers', 'Entrees', 'Deserts', 'Cocktails']

const tabItemText =
  'Chocolate cake marshmallow toffee sweet caramels tootsie roll chocolate bar. Chocolate candy lemon drops cupcake macaroon liquorice. Icing tiramisu cake pastry jujubes lollipop gummies sugar plum pie.'
const totalTabs = items.length

const preTab = () => {
  if (currentTab.value !== 1) currentTab.value -= 1
}

const nextTab = () => {
  if (currentTab.value !== totalTabs) currentTab.value += 1
}
</script>

<template>
  <VtCard>
    <VtTabs v-model="currentTab" grow>
      <VtTab v-for="item in items.length" :key="item" :value="item">
        {{ items[item - 1] }}
      </VtTab>
    </VtTabs>

    <VtCardText>
      <VtWindow v-model="currentTab">
        <VtWindowItem v-for="item in items.length" :key="item" :value="item">
          {{ tabItemText }}
        </VtWindowItem>
      </VtWindow>

      <div class="d-flex justify-center gap-4 mt-3">
        <VtBtn :disabled="currentTab === 1" @click="preTab"> Previous </VtBtn>

        <VtBtn :disabled="currentTab === totalTabs" @click="nextTab"> Next </VtBtn>
      </div>
    </VtCardText>
  </VtCard>
</template>
