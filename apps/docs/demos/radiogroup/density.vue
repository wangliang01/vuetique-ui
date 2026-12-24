<script setup>
import { ref } from 'vue'
import { VtDivider, VtRadio, VtRadioGroup } from '@vuetique/ui'

const columnRadio = ref('radio-1')
const inlineRadio = ref('radio-1')
</script>

<template>
  <VtRadioGroup v-model="columnRadio" density="compact">
    <VtRadio label="Option 1" value="radio-1" />
    <VtRadio label="Option 2" value="radio-2" />
  </VtRadioGroup>

  <VtDivider class="my-3" />

  <VtRadioGroup v-model="inlineRadio" density="compact" inline>
    <VtRadio label="Option 1" value="radio-1" />
    <VtRadio label="Option 2" value="radio-2" />
  </VtRadioGroup>
</template>
