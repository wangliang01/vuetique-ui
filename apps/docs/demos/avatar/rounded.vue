<script setup>
import { VtAvatar } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <VtAvatar rounded="0" color="primary" icon="tabler-user" />

    <VtAvatar rounded="sm" color="secondary" icon="tabler-user" />

    <VtAvatar rounded color="success" icon="tabler-user" />

    <VtAvatar rounded="lg" color="info" icon="tabler-user" />

    <VtAvatar rounded="xl" color="warning" icon="tabler-user" />

    <VtAvatar color="error" icon="tabler-user" />
  </div>
</template>
