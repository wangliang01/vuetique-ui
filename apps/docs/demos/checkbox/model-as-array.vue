<script setup>
import { ref } from 'vue'
import { VtCheckbox } from '@vuetique/ui'

const selected = ref(['John'])

const toggleSelected = (value, checked) => {
  selected.value = checked
    ? [...selected.value, value]
    : selected.value.filter((item) => item !== value)
}
</script>

<template>
  <div class="demo-space-x">
    <VtCheckbox
      :model-value="selected.includes('John')"
      label="John"
      @update:model-value="toggleSelected('John', $event)"
    />

    <VtCheckbox
      :model-value="selected.includes('Jacob')"
      label="Jacob"
      color="success"
      @update:model-value="toggleSelected('Jacob', $event)"
    />

    <VtCheckbox
      :model-value="selected.includes('Johnson')"
      label="Johnson"
      color="info"
      @update:model-value="toggleSelected('Johnson', $event)"
    />
  </div>

  <p class="mt-1">
    {{ selected }}
  </p>
</template>
