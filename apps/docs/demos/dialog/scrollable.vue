<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCard,
  VtCardItem,
  VtCardText,
  VtCardTitle,
  VtDialog,
  VtDivider,
  VtRadio,
  VtRadioGroup
} from '@vuetique/ui'
const countryList = [
  {
    label: 'Bahamas, The',
    value: 'bahamas'
  },
  {
    label: 'Bahrain',
    value: 'bahrain'
  },
  {
    label: 'Bangladesh',
    value: 'bangladesh'
  },
  {
    label: 'Barbados',
    value: 'barbados'
  },
  {
    label: 'Belarus',
    value: 'belarus'
  },
  {
    label: 'Belgium',
    value: 'belgium'
  },
  {
    label: 'Belize',
    value: 'belize'
  },
  {
    label: 'Benin',
    value: 'benin'
  },
  {
    label: 'Bhutan',
    value: 'bhutan'
  },
  {
    label: 'Bolivia',
    value: 'bolivia'
  },
  {
    label: 'Bosnia and Herzegovina',
    value: 'bosnia'
  },
  {
    label: 'Botswana',
    value: 'botswana'
  },
  {
    label: 'Brazil',
    value: 'brazil'
  },
  {
    label: 'Brunei',
    value: 'brunei'
  },
  {
    label: 'Bulgaria',
    value: 'bulgaria'
  },
  {
    label: 'Burkina Faso',
    value: 'burkina'
  }
]

const selectedCountry = ref('')
const isDialogVisible = ref(false)
</script>

<template>
  <VtDialog v-model="isDialogVisible" scrollable max-width="350" content-class="scrollable-dialog">
    <!-- Dialog Activator -->
    <template #activator="{ props }">
      <VtBtn v-bind="props"> Open Dialog </VtBtn>
    </template>

    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isDialogVisible = !isDialogVisible" />

    <!-- Dialog Content -->
    <VtCard>
      <VtCardItem class="pb-5">
        <VtCardTitle>Select Country</VtCardTitle>
      </VtCardItem>

      <VtDivider />
      <VtCardText style="block-size: 300px">
        <VtRadioGroup v-model="selectedCountry" :inline="false">
          <VtRadio
            v-for="country in countryList"
            :key="country.label"
            :label="country.label"
            :value="country.value"
            color="primary"
          />
        </VtRadioGroup>
      </VtCardText>

      <VtDivider />

      <VtCardText class="d-flex justify-end flex-wrap gap-3 pt-5 overflow-visible">
        <VtBtn color="secondary" variant="tonal" @click="isDialogVisible = false"> Close </VtBtn>
        <VtBtn @click="isDialogVisible = false"> Save </VtBtn>
      </VtCardText>
    </VtCard>
  </VtDialog>
</template>

<style>
.scrollable-dialog {
  overflow: visible !important;
}
</style>
