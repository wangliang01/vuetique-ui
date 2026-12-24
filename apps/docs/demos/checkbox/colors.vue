<script setup>
import { ref } from 'vue'
import { VtCheckbox } from '@vuetique/ui'

const colorCheckbox = ref(['Primary', 'Secondary', 'Success', 'Info', 'Warning', 'Error'])

const selectedCheckbox = ref(['Primary', 'Secondary', 'Success', 'Info', 'Warning', 'Error'])

const toggleCheckbox = (color, checked) => {
  selectedCheckbox.value = checked
    ? [...selectedCheckbox.value, color]
    : selectedCheckbox.value.filter((item) => item !== color)
}
</script>

<template>
  <div class="demo-space-x">
    <VtCheckbox
      v-for="color in colorCheckbox"
      :key="color"
      :model-value="selectedCheckbox.includes(color)"
      :label="color"
      :color="color.toLowerCase()"
      @update:model-value="toggleCheckbox(color, $event)"
    />
  </div>
</template>
