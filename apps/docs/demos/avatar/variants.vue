<script setup lang="ts">
import { VtAvatar, type AvatarVariant } from '@vuetique/ui'

const items: { variant: AvatarVariant; label: string }[] = [
  { variant: 'elevated', label: 'elevated' },
  { variant: 'flat', label: 'flat（默认）' },
  { variant: 'tonal', label: 'tonal' },
  { variant: 'outlined', label: 'outlined' },
  { variant: 'text', label: 'text' },
  { variant: 'plain', label: 'plain' }
]
</script>

<template>
  <div class="grid">
    <div v-for="item in items" :key="item.variant" class="item">
      <VtAvatar :variant="item.variant" color="primary" icon="tabler-user" />
      <code>{{ item.label }}</code>
    </div>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 16px;
}
.item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.item code {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
