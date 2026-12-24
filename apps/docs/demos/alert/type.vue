<script setup>
import { VtAlert } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-y">
    <VtAlert type="info"> I'm a alert with a <strong>type</strong> of info </VtAlert>

    <VtAlert type="success"> I'm a alert with a <strong>type</strong> of success </VtAlert>

    <VtAlert type="warning"> I'm a alert with a <strong>type</strong> of warning </VtAlert>

    <VtAlert type="error"> I'm a alert with a <strong>type</strong> of error </VtAlert>
  </div>
</template>
