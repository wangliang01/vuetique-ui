<script setup>
import { ref } from 'vue'
import { VtCheckbox } from '@vuetique/ui'

const toggleCheckboxOne = ref(true)
const toggleCheckboxTwo = ref(true)
const toggleCheckboxThree = ref(true)

const capitalizedLabel = (label) => {
  const convertLabelText = label.toString()

  return convertLabelText.charAt(0).toUpperCase() + convertLabelText.slice(1)
}
</script>

<template>
  <div class="demo-space-x">
    <VtCheckbox v-model="toggleCheckboxOne" :label="capitalizedLabel(toggleCheckboxOne)" />

    <VtCheckbox
      v-model="toggleCheckboxTwo"
      :label="capitalizedLabel(toggleCheckboxTwo)"
      color="success"
    />

    <VtCheckbox
      v-model="toggleCheckboxThree"
      :label="capitalizedLabel(toggleCheckboxThree)"
      color="error"
    />
  </div>
</template>
