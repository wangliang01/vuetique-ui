<script setup lang="ts">
import { VtBtn } from '@vuetique/ui'

const densities = ['default', 'comfortable', 'compact'] as const
</script>

<template>
  <div class="stack">
    <div v-for="density in densities" :key="density" class="line">
      <VtBtn :density="density">density={{ density }}</VtBtn>
      <VtBtn :density="density" variant="tonal">tonal</VtBtn>
      <VtBtn :density="density" icon="tabler-plus" :aria-label="`${density} 新建`" />
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 10px;
}
.line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
