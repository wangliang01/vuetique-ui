<script setup>
import { ref } from 'vue'
import { useElementHover } from '@vueuse/core'
import { VtBadge, VtIcon } from '@vuetique/ui'
const tRefInstagramBadge = ref()
const tRefTwitterBadge = ref()
const tRefWhatsappBadge = ref()
const showTwitterBadgeOnHover = useElementHover(tRefTwitterBadge)
const showInstagramBadgeOnHover = useElementHover(tRefInstagramBadge)
const showWhatsappBadgeOnHover = useElementHover(tRefWhatsappBadge)
</script>

<template>
  <div class="demo-space-x">
    <VtBadge
      content="3"
      class="hover-badge hover-badge-slide"
      :class="{ 'hover-badge-hidden': !showTwitterBadgeOnHover }"
    >
      <VtIcon ref="tRefTwitterBadge" size="25" icon="tabler-brand-twitter" />
    </VtBadge>

    <VtBadge
      content="5"
      class="hover-badge hover-badge-scale"
      :class="{ 'hover-badge-hidden': !showInstagramBadgeOnHover }"
    >
      <VtIcon ref="tRefInstagramBadge" size="25" icon="tabler-brand-instagram" />
    </VtBadge>

    <VtBadge
      content="1"
      class="hover-badge hover-badge-slide"
      :class="{ 'hover-badge-hidden': !showWhatsappBadgeOnHover }"
    >
      <VtIcon ref="tRefWhatsappBadge" size="25" icon="tabler-brand-whatsapp" />
    </VtBadge>
  </div>
</template>

<style scoped>
.hover-badge {
  :deep(.vt-badge__badge) {
    transition:
      transform 0.2s ease,
      opacity 0.2s ease;
  }

  &.hover-badge-hidden :deep(.vt-badge__badge) {
    opacity: 0;
  }

  &.hover-badge-slide.hover-badge-hidden :deep(.vt-badge__badge) {
    transform: translateX(6px);
  }

  &.hover-badge-scale.hover-badge-hidden :deep(.vt-badge__badge) {
    transform: scale(0);
  }
}
</style>
