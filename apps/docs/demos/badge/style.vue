<script setup>
import { VtAvatar, VtBadge, VtBtn, VtImg } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
</script>

<template>
  <div class="demo-space-x d-flex align-center flex-wrap">
    <!-- default -->
    <VtBadge content="1">
      <VtBtn variant="tonal"> Default </VtBtn>
    </VtBadge>

    <!-- bordered -->
    <VtBadge content="5" bordered>
      <VtBtn variant="tonal"> Border </VtBtn>
    </VtBadge>

    <!-- dot -->
    <VtBadge dot location="bottom end" offset-x="3" offset-y="3">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <!-- inline -->
    <VtBadge inline content="5">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <!-- Rounded -->
    <VtBadge content="5" class="badge-rounded-sm">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>
  </div>
</template>

<style scoped>
.badge-rounded-sm :deep(.vt-badge__badge) {
  border-radius: var(--vt-radius-sm);
}
</style>
