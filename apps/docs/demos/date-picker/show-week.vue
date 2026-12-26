<script setup lang="ts">
import { ref } from 'vue'
import { VtDatePicker } from '@vuetique/ui'

const date = ref<Date | null>(new Date(2026, 11, 25))
</script>

<template>
  <VtDatePicker v-model="date" show-week />
</template>
