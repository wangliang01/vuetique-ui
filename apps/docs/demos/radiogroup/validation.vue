<script setup>
import { ref } from 'vue'
import { VtRadio, VtRadioGroup } from '@vuetique/ui'

const radioGroup = ref('1')
const rules = [(value) => (value !== '3' ? true : 'Do not select the third one!')]
</script>

<template>
  <VtRadioGroup v-model="radioGroup" inline :rules="rules" :error="radioGroup === '3'">
    <VtRadio v-for="n in 3" :key="n" :label="`Radio ${n}`" :value="String(n)" />
  </VtRadioGroup>
</template>
