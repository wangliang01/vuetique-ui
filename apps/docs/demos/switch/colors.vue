<script setup>
import { ref } from 'vue'
import { VtSwitch } from '@vuetique/ui'

const selectedSwitch = ref(['Primary', 'Secondary', 'Success', 'Info', 'Warning', 'Error'])

const switches = ref(['Primary', 'Secondary', 'Success', 'Info', 'Warning', 'Error'])

const toggleSwitch = (item, checked) => {
  selectedSwitch.value = checked
    ? [...selectedSwitch.value, item]
    : selectedSwitch.value.filter((value) => value !== item)
}
</script>

<template>
  <div class="demo-space-x">
    <VtSwitch
      v-for="item in switches"
      :key="item"
      :model-value="selectedSwitch.includes(item)"
      :label="item"
      :color="item.toLowerCase()"
      @update:model-value="toggleSwitch(item, $event)"
    />
  </div>
</template>
