<script setup>
import { VtAvatar, VtChip, VtDataTable, VtImg } from '@vuetique/ui'
import data from './datatable'

const headers = [
  {
    title: 'NAME',
    key: 'fullName'
  },
  {
    title: 'EMAIL',
    key: 'email'
  },
  {
    title: 'DATE',
    key: 'startDate'
  },
  {
    title: 'SALARY',
    key: 'salary'
  },
  {
    title: 'AGE',
    key: 'age'
  },
  {
    title: 'STATUS',
    key: 'status'
  }
]

const resolveStatusVariant = (status) => {
  if (status === 1)
    return {
      color: 'primary',
      text: 'Current'
    }
  else if (status === 2)
    return {
      color: 'success',
      text: 'Professional'
    }
  else if (status === 3)
    return {
      color: 'error',
      text: 'Rejected'
    }
  else if (status === 4)
    return {
      color: 'warning',
      text: 'Resigned'
    }
  else
    return {
      color: 'info',
      text: 'Applied'
    }
}
</script>

<template>
  <VtDataTable :headers="headers" :items="data" :items-per-page="10" height="300" fixed-header>
    <!-- full name -->
    <template #item.fullName="{ item }">
      <div class="d-flex align-center">
        <VtAvatar
          size="32"
          :color="item.avatar ? '' : 'primary'"
          :class="item.avatar ? '' : 'v-avatar-light-bg primary--text'"
          :variant="!item.avatar ? 'tonal' : undefined"
        >
          <VtImg v-if="item.avatar" :src="item.avatar" />
          <span v-else>{{ avatarText(item.fullName) }}</span>
        </VtAvatar>
        <div class="d-flex flex-column ms-3">
          <span class="d-block font-weight-medium text-high-emphasis text-truncate">{{
            item.fullName
          }}</span>
          <small>{{ item.post }}</small>
        </div>
      </div>
    </template>

    <!-- status -->
    <template #item.status="{ item }">
      <VtChip
        :color="resolveStatusVariant(item.status).color"
        class="font-weight-medium"
        size="small"
      >
        {{ resolveStatusVariant(item.status).text }}
      </VtChip>
    </template>
  </VtDataTable>
</template>
