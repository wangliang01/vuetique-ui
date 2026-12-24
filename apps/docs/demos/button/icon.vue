<script setup>
import { VtBtn, VtIcon } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtBtn>
      Accept
      <VtIcon end icon="tabler-checkbox" />
    </VtBtn>

    <VtBtn color="secondary"> <VtIcon start icon="tabler-circle-minus" />Cancel </VtBtn>

    <VtBtn color="success">
      Upload
      <VtIcon end icon="tabler-cloud-upload" />
    </VtBtn>

    <VtBtn color="info">
      <VtIcon start icon="tabler-arrow-left" />
      Back
    </VtBtn>

    <VtBtn color="warning">
      <VtIcon icon="tabler-settings" />
    </VtBtn>

    <VtBtn color="error">
      <VtIcon icon="tabler-circle-off" />
    </VtBtn>
  </div>
</template>
