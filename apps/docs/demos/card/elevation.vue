<script setup lang="ts">
import { VtCard } from '@vuetique/ui'

const levels = [0, 2, 4, 6, 8, 12, 16, 24]
</script>

<template>
  <div class="stack">
    <div class="grid elevations">
      <VtCard
        v-for="level in levels"
        :key="level"
        :elevation="level"
        :title="`elevation ${level}`"
        text="阴影档位 0–24"
      />
    </div>
    <div class="grid flags">
      <VtCard flat title="flat" text="布尔属性：去掉阴影" />
      <VtCard border title="border" text="thin 边框，默认去掉阴影" />
      <VtCard :elevation="8" flat title="elevation 优先" text="显式 elevation 优先于 flat" />
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 18px;
  width: 100%;
  max-width: 640px;
}
.elevations {
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 18px;
}
.flags {
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 18px;
}
</style>
