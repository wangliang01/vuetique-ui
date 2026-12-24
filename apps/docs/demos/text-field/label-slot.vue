<script setup>
import { VtIcon } from '@vuetique/ui'
</script>

<template>
  <AppTextField>
    <template #label>
      What about &nbsp;<strong>icon</strong>&nbsp;here?
      <VtIcon icon="tabler-file-search" />
    </template>
  </AppTextField>
</template>
