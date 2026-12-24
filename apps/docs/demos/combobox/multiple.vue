<script setup>
import { ref } from 'vue'
import { VtAvatar, VtChip, VtCol, VtRow } from '@vuetique/ui'

const selectedItem = ref(['Vuetify', 'Programming'])

const items = ['Programming', 'Design', 'Vue', 'Vuetify']
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <AppCombobox
        v-model="selectedItem"
        :items="items"
        placeholder="deployment"
        label="Select a favorite activity or create a new one"
        multiple
      />
    </VtCol>

    <VtCol cols="12">
      <AppCombobox
        v-model="selectedItem"
        :items="items"
        placeholder="deployment"
        label="I use chips"
        multiple
        chips
      />
    </VtCol>

    <VtCol cols="12">
      <AppCombobox
        v-model="selectedItem"
        placeholder="deployment"
        label="I'm readonly"
        chips
        multiple
        readonly
      />
    </VtCol>

    <VtCol cols="12">
      <AppCombobox
        v-model="selectedItem"
        :items="items"
        placeholder="deployment"
        label="I use selection slot"
        multiple
      >
        <template #selection="{ item }">
          <VtChip size="small">
            <template #prepend>
              <VtAvatar color="primary" size="16">
                {{ String(item.title).charAt(0).toUpperCase() }}
              </VtAvatar>
            </template>

            {{ item.title }}
          </VtChip>
        </template>
      </AppCombobox>
    </VtCol>
  </VtRow>
</template>
