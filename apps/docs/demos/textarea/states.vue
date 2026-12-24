<script setup>
import { VtCol, VtRow } from '@vuetique/ui'
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <AppTextarea
        disabled
        label="Disabled"
        hint="Hint text"
        placeholder="Placeholder Text"
        rows="2"
      />
    </VtCol>

    <VtCol cols="12">
      <AppTextarea
        readonly
        rows="2"
        label="Readonly"
        placeholder="Placeholder Text"
        hint="Hint text"
      />
    </VtCol>
  </VtRow>
</template>
