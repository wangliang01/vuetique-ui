<script setup>
import { VtBtn } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtBtn to="alert"> String Literal </VtBtn>

    <VtBtn color="warning" :to="{ path: 'alert' }"> Object Path </VtBtn>

    <VtBtn color="success" :to="{ name: 'components-alert' }"> Named Router </VtBtn>

    <VtBtn color="secondary" :to="{ path: 'alert', query: { plan: 'private' } }">
      With Query
    </VtBtn>
  </div>
</template>
