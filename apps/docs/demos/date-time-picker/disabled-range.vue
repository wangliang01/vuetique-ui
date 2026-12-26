<script setup>
import { ref } from 'vue'

const now = new Date()
const currentMonth = String(now.getMonth() + 1).padStart(2, '0')
const currentYear = now.getFullYear()
const date = ref('')
</script>

<template>
  <AppDateTimePicker
    v-model="date"
    label="Disabled Range"
    placeholder="Select date"
    :config="{
      dateFormat: 'Y-m-d',
      disable: [
        { from: `${currentYear}-${currentMonth}-20`, to: `${currentYear}-${currentMonth}-25` }
      ]
    }"
  />
</template>
