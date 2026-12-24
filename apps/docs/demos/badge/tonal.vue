<script setup>
import { VtAvatar, VtBadge, VtBtn, VtImg } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
</script>

<template>
  <div class="demo-space-x">
    <VtBadge content="5" class="badge-tonal">
      <VtAvatar size="48">
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>

    <!-- default -->
    <VtBadge content="1" class="badge-tonal" color="error">
      <VtBtn color="error"> Default </VtBtn>
    </VtBadge>

    <!-- icon -->
    <VtBadge icon="tabler-lock-open" color="info" class="badge-tonal">
      <VtAvatar>
        <VtImg :src="avatar1" />
      </VtAvatar>
    </VtBadge>
  </div>
</template>

<style scoped>
.badge-tonal {
  &[data-color='primary'] :deep(.vt-badge__badge) {
    color: var(--vt-color-primary);
    background-color: var(--vt-color-primary-soft);
  }

  &[data-color='error'] :deep(.vt-badge__badge) {
    color: var(--vt-color-danger);
    background-color: var(--vt-color-danger-soft);
  }

  &[data-color='info'] :deep(.vt-badge__badge) {
    color: var(--vt-color-info);
    background-color: var(--vt-color-info-soft);
  }
}
</style>
