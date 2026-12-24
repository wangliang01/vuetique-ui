<script setup>
import { ref } from 'vue'
import { VtAlert, VtBtn } from '@vuetique/ui'
const isAlertVisible = ref(true)
</script>

<template>
  <div class="alert-demo-v-model-wrapper">
    <VtAlert v-model="isAlertVisible" color="warning" variant="tonal">
      non adipiscing dolor urna a orci. Sed mollis, eros et ultrices tempus, mauris ipsum aliquam
      libero, non adipiscing dolor urna a orci. Curabitur blandit mollis lacus. Curabitur ligula
      sapien, tincidunt non, euismod vitae, posuere imperdiet, leo.
    </VtAlert>
  </div>

  <!-- button -->
  <VtBtn @click="isAlertVisible = !isAlertVisible">
    {{ isAlertVisible ? 'Hide Alert' : 'Show Alert' }}
  </VtBtn>
</template>

<style>
.alert-demo-v-model-wrapper {
  margin-block-end: 1rem;
  min-block-size: 80px;
}
</style>
