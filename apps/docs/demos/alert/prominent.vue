<script setup>
import { VtAlert } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-y">
    <VtAlert type="info" class="alert-prominent">
      <template #text>
        Macaroon I love tiramisu I love wafer apple pie jelly beans shortbread.
      </template>
    </VtAlert>

    <VtAlert color="success" icon="tabler-school" class="alert-prominent">
      Cotton candy tart tiramisu lollipop gummi bears oat cake cupcake macaroon.
    </VtAlert>

    <VtAlert icon="tabler-shield-lock" type="warning" class="alert-prominent">
      Ice cream candy I love wafer bonbon gingerbread candy canes tiramisu.
    </VtAlert>
  </div>
</template>

<style scoped>
.alert-prominent {
  :deep(.vt-alert__prepend) {
    width: auto !important;
    height: auto !important;
    background-color: transparent !important;
    box-shadow: none !important;
  }

  :deep(.vt-alert__prepend .vt-icon) {
    font-size: 2.5rem !important;
  }
}
</style>
