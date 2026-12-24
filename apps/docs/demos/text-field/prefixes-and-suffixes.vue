<script setup>
import { ref } from 'vue'
import { VtCol, VtRow } from '@vuetique/ui'
const amount = ref(10.05)
const weight = ref(28.02)
const email = ref('example')
const time = ref('04:56')
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <AppTextField v-model="amount" label="Amount" prefix="$" type="number" placeholder="10.05" />
    </VtCol>

    <VtCol cols="12">
      <AppTextField
        v-model="weight"
        label="Weight"
        suffix="lbs"
        type="number"
        placeholder="28.02"
      />
    </VtCol>

    <VtCol cols="12">
      <AppTextField
        v-model="email"
        label="Email address"
        suffix="@gmail.com"
        placeholder="example"
      />
    </VtCol>

    <VtCol cols="12">
      <AppTextField
        v-model="time"
        label="Label Text"
        type="time"
        suffix="PST"
        placeholder="04:56"
      />
    </VtCol>
  </VtRow>
</template>
