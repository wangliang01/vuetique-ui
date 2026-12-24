<script setup>
import { ref } from 'vue'
import { VtCol, VtRow } from '@vuetique/ui'
const title = ref('Preliminary report')
const description = ref('California is a state in the western United States')
const rules = [(v) => v.length <= 25 || 'Max 25 characters']
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <AppTextField
        v-model="title"
        :rules="rules"
        counter="25"
        placeholder="Placeholder Text"
        hint="This field uses counter prop"
        label="Regular"
      />
    </VtCol>

    <VtCol cols="12">
      <AppTextField
        v-model="description"
        :rules="rules"
        counter
        maxlength="25"
        placeholder="Placeholder Text"
        hint="This field uses maxlength attribute"
        label="Limit exceeded"
      />
    </VtCol>
  </VtRow>
</template>
