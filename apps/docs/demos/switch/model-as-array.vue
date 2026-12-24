<script setup>
import { ref } from 'vue'
import { VtSwitch } from '@vuetique/ui'

const people = ref(['John'])

const toggleSelected = (value, checked) => {
  people.value = checked ? [...people.value, value] : people.value.filter((item) => item !== value)
}
</script>

<template>
  <div class="demo-space-x">
    <VtSwitch
      :model-value="people.includes('John')"
      label="John"
      @update:model-value="toggleSelected('John', $event)"
    />

    <VtSwitch
      :model-value="people.includes('Jacob')"
      label="Jacob"
      @update:model-value="toggleSelected('Jacob', $event)"
    />
  </div>

  <p class="mt-2 mb-0">
    {{ people }}
  </p>
</template>
