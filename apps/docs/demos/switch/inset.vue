<script setup>
import { ref } from 'vue'
import { VtSwitch } from '@vuetique/ui'

const insetSwitch1 = ref(true)
const insetSwitch2 = ref(false)
</script>

<template>
  <div class="demo-space-x">
    <VtSwitch v-model="insetSwitch1" inset :label="`Switch 1: ${insetSwitch1.toString()}`" />
    <VtSwitch v-model="insetSwitch2" inset :label="`Switch 2: ${insetSwitch2.toString()}`" />
  </div>
</template>
