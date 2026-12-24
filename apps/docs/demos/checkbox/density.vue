<script setup>
import { ref } from 'vue'
import { VtCheckbox } from '@vuetique/ui'
const checkboxOne = ref(true)
const checkboxTwo = ref(false)

const capitalizedLabel = (label) => {
  const convertLabelText = label.toString()

  return convertLabelText.charAt(0).toUpperCase() + convertLabelText.slice(1)
}
</script>

<template>
  <div class="demo-space-x">
    <VtCheckbox v-model="checkboxOne" density="compact" :label="capitalizedLabel(checkboxOne)" />

    <VtCheckbox v-model="checkboxTwo" density="compact" :label="capitalizedLabel(checkboxTwo)" />
  </div>
</template>
