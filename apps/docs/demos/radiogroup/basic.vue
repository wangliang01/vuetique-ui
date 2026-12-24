<script setup>
import { ref } from 'vue'
import { VtRadio, VtRadioGroup } from '@vuetique/ui'

const radioGroup = ref('1')
</script>

<template>
  <div class="">
    <VtRadioGroup v-model="radioGroup">
      <VtRadio v-for="n in 2" :key="n" :label="`Radio ${n}`" :value="String(n)" />
    </VtRadioGroup>
  </div>
</template>
