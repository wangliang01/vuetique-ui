<script setup>
import { ref } from 'vue'
import { VtCol, VtRow, VtSlider } from '@vuetique/ui'
const satisfactionEmojis = ['😭', '😢', '😔', '🙁', '😐', '🙂', '😊', '😁', '😄', '😍']

const slider = ref(45)
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <div class="text-caption">Show thumb when using slider</div>
      <VtSlider v-model="slider" thumb-label />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">Always show thumb label</div>
      <VtSlider v-model="slider" thumb-label="always" />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">Custom thumb size</div>
      <VtSlider v-model="slider" :thumb-size="30" thumb-label="always" />
    </VtCol>

    <VtCol cols="12">
      <div class="text-caption">Custom thumb label</div>
      <VtSlider v-model="slider" thumb-label="always">
        <template #thumb-label="{ modelValue }">
          {{ satisfactionEmojis[Math.min(Math.floor(modelValue / 10), 9)] }}
        </template>
      </VtSlider>
    </VtCol>
  </VtRow>
</template>
