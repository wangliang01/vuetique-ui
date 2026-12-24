<script setup>
import { VtAvatar, VtBadge, VtImg } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
</script>

<template>
  <div class="demo-space-x">
    <VtBadge content="99" offset-x="5" offset-y="-1">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <VtBadge content="99+" offset-x="5" offset-y="-1">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <VtBadge content="999+" offset-x="5" offset-y="-1">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>
  </div>
</template>
