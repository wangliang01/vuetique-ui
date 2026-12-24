<script setup>
import { ref } from 'vue'
import { VtRadio, VtRadioGroup } from '@vuetique/ui'
const radios = ref('DuckDuckGo')
</script>

<template>
  <VtRadioGroup v-model="radios">
    <template #label>
      <div>Your favorite <strong>search engine</strong></div>
    </template>

    <VtRadio value="Google">
      <template #label>
        <div>Of course it's <span class="text-success"> Google </span></div>
      </template>
    </VtRadio>

    <VtRadio value="DuckDuckGo">
      <template #label>
        <div>Definitely <span class="text-primary"> DuckDuckGo </span></div>
      </template>
    </VtRadio>
  </VtRadioGroup>
</template>
