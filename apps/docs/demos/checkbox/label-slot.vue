<script setup>
import { ref } from 'vue'
import { VtCheckbox, VtTooltip } from '@vuetique/ui'
const checkbox = ref(false)
</script>

<template>
  <VtCheckbox v-model="checkbox">
    <template #label>
      <div>
        I agree that
        <VtTooltip location="bottom">
          <template #activator="{ props }">
            <a
              href="https://vuetifyjs.com/"
              target="_blank"
              rel="noopener noreferrer"
              v-bind="props"
              @click.stop
            >
              Vuetify
            </a>
          </template>
          Opens in new window
        </VtTooltip>
        is awesome
      </div>
    </template>
  </VtCheckbox>
</template>
