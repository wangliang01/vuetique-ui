<script setup>
import { VtAvatar, VtBtn, VtIcon, VtImg, VtTooltip } from '@vuetique/ui'

import avatar4 from '@images/avatars/avatar-4.png'
</script>

<template>
  <div class="demo-space-x">
    <VtBtn>
      Button
      <VtTooltip location="top" activator="parent"> Tooltip </VtTooltip>
    </VtBtn>

    <VtAvatar color="info">
      <VtImg :src="avatar4" />
      <VtTooltip location="top" activator="parent"> Tooltip on Avatar </VtTooltip>
    </VtAvatar>

    <VtTooltip location="top">
      <template #activator="{ props }">
        <VtIcon v-bind="props" size="30" icon="tabler-user" />
      </template>
      <span>Tooltip on Icon</span>
    </VtTooltip>
  </div>
</template>
