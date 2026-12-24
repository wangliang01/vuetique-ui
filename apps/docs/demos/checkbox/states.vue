<script setup>
import { ref } from 'vue'
import { VtCheckbox } from '@vuetique/ui'
const toggleCheckbox = ref(true)
const toggleIndeterminateCheckbox = ref(true)
const disabledCheckbox = ref(true)
const toggleOffCheckbox = ref(false)
</script>

<template>
  <div class="demo-space-x">
    <VtCheckbox v-model="toggleCheckbox" label="On" />

    <VtCheckbox v-model="toggleOffCheckbox" label="Off" />

    <VtCheckbox
      v-model:indeterminate="toggleIndeterminateCheckbox"
      v-model="toggleIndeterminateCheckbox"
      label="Indeterminate"
    />

    <VtCheckbox :model-value="disabledCheckbox" disabled label="On disabled" />

    <VtCheckbox disabled label="Off disabled" />
  </div>
</template>
