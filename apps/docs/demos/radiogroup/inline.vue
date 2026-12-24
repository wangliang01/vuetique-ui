<script setup>
import { ref } from 'vue'
import { VtDivider, VtRadio, VtRadioGroup } from '@vuetique/ui'
const columnRadio = ref('radio-1')
const inlineRadio = ref('radio-1')
</script>

<template>
  <VtRadioGroup v-model="columnRadio">
    <VtRadio label="Option 1" value="radio-1" />
    <VtRadio label="Option 2" value="radio-2" />
  </VtRadioGroup>

  <VtDivider class="my-4" />

  <VtRadioGroup v-model="inlineRadio" inline>
    <VtRadio label="Option 1" value="radio-1" />
    <VtRadio label="Option 2" value="radio-2" />
  </VtRadioGroup>
</template>
