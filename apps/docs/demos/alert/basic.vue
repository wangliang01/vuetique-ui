<script setup>
import { VtAlert } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-y">
    <VtAlert color="primary"> Good Morning! Start your day with some alerts. </VtAlert>
    <VtAlert title="Alert Title" type="error" closable text="Alert Text" />
  </div>
</template>
