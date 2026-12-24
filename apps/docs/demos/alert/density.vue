<script setup>
import { VtAlert } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-y">
    <VtAlert density="compact" color="primary" variant="tonal">
      I'm a compact alert with a <strong>color</strong> of primary.
    </VtAlert>

    <VtAlert density="comfortable" color="secondary" variant="tonal">
      I'm a comfortable alert with the <strong>variant</strong> prop and a <strong>color</strong> of
      secondary.
    </VtAlert>

    <VtAlert density="default" color="success" variant="tonal">
      I'm a default alert with the <strong>color</strong> of success.
    </VtAlert>
  </div>
</template>
