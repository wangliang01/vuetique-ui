<script setup>
import { VtBtn } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtBtn> Normal Button </VtBtn>
    <VtBtn color="secondary" class="rounded-lg"> Rounded Button </VtBtn>
    <VtBtn color="success" class="rounded-0"> Tile Button </VtBtn>
    <VtBtn color="info" class="rounded-pill"> Pill Button </VtBtn>
  </div>
</template>
