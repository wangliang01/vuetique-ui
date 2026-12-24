<script setup>
import { ref } from 'vue'
import { VtBtn, VtFadeTransition, VtIcon, VtProgressCircular, VtTooltip } from '@vuetique/ui'
import logo from '@images/logo.svg?raw'

const message = ref('Hey!')
const loading = ref(false)

const clickMe = () => {
  loading.value = true
  message.value = 'Wait for it...'
  setTimeout(() => {
    loading.value = false
    message.value = "You've clicked me!"
  }, 2000)
}
</script>

<template>
  <AppTextField
    v-model="message"
    clearable
    label="Message"
    placeholder="Hey!!"
    type="text"
    class="textfield-demo-icon-slot"
  >
    <!-- Prepend -->
    <template #prepend>
      <VtTooltip location="bottom">
        <template #activator="{ props }">
          <VtIcon v-bind="props" icon="tabler-help" />
        </template>
        I'm a tooltip
      </VtTooltip>
    </template>

    <!-- AppendInner -->
    <template #append-inner>
      <VtFadeTransition leave-absolute>
        <VtProgressCircular v-if="loading" color="primary" width="3" size="24" indeterminate />

        <span
          v-else
          class="text-2xl"
          style="line-height: 0; color: rgb(var(--vx-global-theme-primary))"
          v-html="logo"
        />
      </VtFadeTransition>
    </template>

    <!-- Append -->
    <template #append>
      <VtBtn class="textfield-demo-icon-btn" @click="clickMe">
        <VtIcon icon="tabler-viewfinder" color="#fff" size="22" />
        <span class="ms-3 textfield-demo-icon-btn__label">Click me</span>
      </VtBtn>
    </template>
  </AppTextField>
</template>

<style scoped>
@media (max-width: 959px) {
  .textfield-demo-icon-btn__label {
    display: none;
  }
}
</style>
