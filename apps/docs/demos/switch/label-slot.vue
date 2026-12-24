<script setup>
import { ref } from 'vue'
import { VtProgressCircular, VtSwitch } from '@vuetique/ui'

const switchMe = ref(false)
</script>

<template>
  <div class="d-inline-flex align-center">
    <VtSwitch v-model="switchMe" aria-label="Turn on the progress" />
    <span class="ms-2">
      Turn on the progress:
      <VtProgressCircular :indeterminate="switchMe" class="ms-2" />
    </span>
  </div>
</template>
