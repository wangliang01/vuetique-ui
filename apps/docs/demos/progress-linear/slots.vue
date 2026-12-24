<script setup>
import { ref } from 'vue'
import { VtProgressLinear } from '@vuetique/ui'

const skill = ref(20)
const knowledge = ref(33)
const power = ref(78)
</script>

<template>
  <div class="demo-space-y">
    <VtProgressLinear v-model="power" color="primary" height="8" />

    <VtProgressLinear v-model="skill" color="primary" height="20">
      <template #default="{ value }">
        <span>{{ Math.ceil(value) }}%</span>
      </template>
    </VtProgressLinear>

    <VtProgressLinear v-model="knowledge" height="20" color="primary">
      <span>{{ Math.ceil(knowledge) }}%</span>
    </VtProgressLinear>
  </div>
</template>
