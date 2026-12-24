<script setup lang="ts">
import { VtAvatar } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtAvatar>PI</VtAvatar>
    <VtAvatar color="primary">PI</VtAvatar>
    <VtAvatar color="secondary" variant="tonal">SE</VtAvatar>
    <VtAvatar color="success" icon="tabler-user" />
    <VtAvatar image="/logo.png" alt="Vuetique 标识" />
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}
</style>
