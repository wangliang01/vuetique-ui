<script setup>
import { VtAvatar, VtBadge, VtImg } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
</script>

<template>
  <div class="demo-space-x">
    <VtBadge dot bordered color="success" location="bottom end" :offset-x="5" :offset-y="1">
      <VtAvatar size="large">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <VtBadge dot bordered color="warning" location="bottom end" :offset-x="5" :offset-y="1">
      <VtAvatar size="large">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <VtBadge dot bordered color="error" location="bottom end" :offset-x="5" :offset-y="1">
      <VtAvatar size="large">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>
  </div>
</template>
