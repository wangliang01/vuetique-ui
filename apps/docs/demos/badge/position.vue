<script setup>
import { VtAvatar, VtBadge, VtImg } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
</script>

<template>
  <div class="demo-space-x">
    <!-- 👉 Top End -->
    <VtBadge content="1" location="end top">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <!-- 👉 Bottom Start -->
    <VtBadge location="bottom start" content="2">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <!-- 👉 Bottom End -->
    <VtBadge location="bottom end" content="3">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <!-- 👉 top Start -->
    <VtBadge location="top start" content="4">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>
  </div>
</template>
