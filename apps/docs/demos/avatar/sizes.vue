<script setup>
import { VtAvatar } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtAvatar color="primary" size="x-small">
      <small>PI</small>
    </VtAvatar>

    <VtAvatar color="secondary" size="small"> PI </VtAvatar>

    <VtAvatar color="success"> PI </VtAvatar>

    <VtAvatar color="info" size="large">
      <span class="text-lg">PI</span>
    </VtAvatar>

    <VtAvatar color="error" size="x-large">
      <span class="text-lg">PI</span>
    </VtAvatar>
  </div>
</template>
