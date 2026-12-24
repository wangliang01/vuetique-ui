<script setup>
import { ref } from 'vue'
import { VtProgressCircular, VtSwitch } from '@vuetique/ui'

const switchOn = ref('on')
const switchOnDisabled = ref('on')
const switchOnLoading = ref(true)
</script>

<template>
  <div class="demo-space-x">
    <VtSwitch v-model="switchOn" value="on" label="On" />

    <VtSwitch label="Off" />

    <VtSwitch v-model="switchOnDisabled" value="on" disabled label="On disabled" />

    <VtSwitch disabled label="Off disabled" />

    <VtSwitch v-model="switchOnLoading" :label="`${switchOnLoading ? 'On' : 'Off'} loading`">
      <template #thumb>
        <VtProgressCircular indeterminate color="warning" size="16" width="2" />
      </template>
    </VtSwitch>
  </div>
</template>
