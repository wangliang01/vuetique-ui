<script setup>
import { VtAvatar } from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'
import avatar5 from '@images/avatars/avatar-5.png'
import avatar6 from '@images/avatars/avatar-6.png'
</script>

<template>
  <div class="demo-space-x">
    <VtAvatar :image="avatar1" />

    <VtAvatar :image="avatar2" />

    <VtAvatar :image="avatar3" />

    <VtAvatar :image="avatar4" />

    <VtAvatar :image="avatar5" />

    <VtAvatar :image="avatar6" />
  </div>
</template>
