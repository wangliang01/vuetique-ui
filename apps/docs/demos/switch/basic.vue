<script setup>
import { ref } from 'vue'
import { VtSwitch } from '@vuetique/ui'
const toggleSwitch = ref(true)
const toggleFalseSwitch = ref(false)

const capitalizedLabel = (label) => {
  const convertLabelText = label.toString()

  return convertLabelText.charAt(0).toUpperCase() + convertLabelText.slice(1)
}
</script>

<template>
  <div class="demo-space-x">
    <VtSwitch v-model="toggleSwitch" :label="capitalizedLabel(toggleSwitch)" />

    <VtSwitch v-model="toggleFalseSwitch" :label="capitalizedLabel(toggleFalseSwitch)" />
  </div>
</template>
