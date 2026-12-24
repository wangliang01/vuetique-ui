<script setup>
import { ref } from 'vue'
import { VtSwitch } from '@vuetique/ui'
const switch1 = ref(1)
const switch2 = ref('Show')
</script>

<template>
  <div class="demo-space-x">
    <VtSwitch v-model="switch1" :label="switch1.toString()" :true-value="1" :false-value="0" />

    <VtSwitch v-model="switch2" :label="switch2.toString()" true-value="Show" false-value="Hide" />
  </div>
</template>
