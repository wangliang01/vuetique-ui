<script setup>
import { VtAvatar, VtChip } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'
</script>

<template>
  <div class="demo-space-x">
    <VtChip>
      <template #prepend>
        <VtAvatar :size="20" :image="avatar1" />
      </template>
      <span>John Doe</span>
    </VtChip>

    <VtChip>
      <template #prepend>
        <VtAvatar :size="20" :image="avatar2" />
      </template>
      <span>Darcy Nooser</span>
    </VtChip>

    <VtChip :label="false">
      <template #prepend>
        <VtAvatar :size="24" :image="avatar3" />
      </template>
      <span>Felicia Risker</span>
    </VtChip>

    <VtChip :label="false">
      <template #prepend>
        <VtAvatar :size="24" :image="avatar4" />
      </template>
      <span>Minnie Mostly</span>
    </VtChip>
  </div>
</template>
