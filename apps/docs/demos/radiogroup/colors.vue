<script setup>
import { ref } from 'vue'
import { VtRadio, VtRadioGroup } from '@vuetique/ui'
const selectedRadio = ref('primary')

const colorsRadio = ['Primary', 'Secondary', 'Success', 'Info', 'Warning', 'Error']
</script>

<template>
  <VtRadioGroup v-model="selectedRadio" inline>
    <div>
      <VtRadio
        v-for="radio in colorsRadio"
        :key="radio"
        :label="radio"
        :color="radio.toLocaleLowerCase()"
        :value="radio.toLocaleLowerCase()"
      />
    </div>
  </VtRadioGroup>
</template>
