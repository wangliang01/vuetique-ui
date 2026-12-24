<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtIcon, VtTooltip } from '@vuetique/ui'

const visible = ref(false)
</script>

<template>
  <div class="row">
    <VtBtn variant="tonal" @click="visible = !visible">toggle tooltip</VtBtn>

    <VtTooltip v-model="visible" location="top" text="受控提示">
      <template #activator="{ props }">
        <VtIcon v-bind="props" icon="tabler-brand-instagram" size="24" />
      </template>
    </VtTooltip>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}
</style>
