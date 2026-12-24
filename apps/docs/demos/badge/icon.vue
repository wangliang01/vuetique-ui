<script setup>
import { VtAvatar, VtBadge, VtIcon, VtImg } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
</script>

<template>
  <div class="demo-space-x">
    <!-- avatar -->
    <VtBadge>
      <template #badge>
        <VtIcon icon="tabler-bulb" />
      </template>

      <VtAvatar>
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <!-- icon -->
    <VtBadge icon="tabler-lock-open">
      <VtAvatar>
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>
  </div>
</template>
