<script setup>
import { ref } from 'vue'
import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'
import avatar5 from '@images/avatars/avatar-5.png'
import { VtAvatar, VtChip } from '@vuetique/ui'

const items = [
  {
    name: 'Sandra Adams',
    avatar: avatar1
  },
  {
    name: 'Ali Connors',
    avatar: avatar2
  },
  {
    name: 'Trevor Hansen',
    avatar: avatar3
  },
  {
    name: 'Tucker Smith',
    avatar: avatar4
  },
  {
    name: 'Britta Holt',
    avatar: avatar5
  }
]

const value = ref(['Sandra Adams'])
</script>

<template>
  <AppSelect
    v-model="value"
    :items="items"
    item-title="name"
    item-value="name"
    label="Select Item"
    placeholder="Select Item"
    multiple
    clearable
    clear-icon="tabler-x"
  >
    <template #selection="{ item }">
      <VtChip>
        <template #prepend>
          <VtAvatar :image="item.raw.avatar" />
        </template>

        <span>{{ item.title }}</span>
      </VtChip>
    </template>
  </AppSelect>
</template>
