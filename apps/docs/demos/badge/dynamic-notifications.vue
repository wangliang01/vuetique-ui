<script setup>
import { ref } from 'vue'
import { VtBadge, VtBtn, VtIcon } from '@vuetique/ui'
const notifications = ref()
</script>

<template>
  <div class="d-flex align-center">
    <VtBadge v-if="notifications" :content="notifications" color="success" class="me-5">
      <VtIcon size="40" icon="tabler-brand-vue" />
    </VtBadge>
    <VtIcon v-else size="40" icon="tabler-brand-vue" class="me-5" />

    <div class="demo-space-x">
      <VtBtn @click="notifications = (notifications || 0) + 1"> Send Message </VtBtn>

      <VtBtn color="error" @click="notifications = 0"> Clear Notifications </VtBtn>
    </div>
  </div>
</template>
