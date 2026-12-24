<script setup lang="ts">
import { VtAvatar, VtChip, VtDataTable } from '@vuetique/ui'

const headers = [
  { title: 'User', key: 'name' },
  { title: 'Role', key: 'role' },
  { title: 'Status', key: 'status', align: 'center' as const },
  { title: 'Action', key: 'action', sortable: false, align: 'end' as const }
]

const items = [
  { id: 1, name: 'Jordan Stevenson', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Francesca Delarosa', role: 'Editor', status: 'Pending' },
  { id: 3, name: 'Emerson Steele', role: 'Author', status: 'Inactive' }
]
</script>

<template>
  <div class="demo-panel">
    <VtDataTable :headers="headers" :items="items" hide-default-footer>
      <template #header.status="{ column }">
        <span class="status-header">{{ column.title }}</span>
      </template>
      <template #item.name="{ item }">
        <span class="user">
          <VtAvatar
            :text="
              item.name
                .split(' ')
                .map((part) => part[0])
                .join('')
            "
            size="32"
          />
          <span>{{ item.name }}</span>
        </span>
      </template>
      <template #item.status="{ value }">
        <VtChip
          :text="String(value)"
          size="small"
          :color="value === 'Active' ? 'success' : value === 'Pending' ? 'warning' : 'secondary'"
        />
      </template>
      <template #item.action="{ item }">
        <span class="action">Edit #{{ item.id }}</span>
      </template>
    </VtDataTable>
  </div>
</template>

<style scoped>
.demo-panel {
  width: 100%;
}

.user {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.status-header {
  color: var(--vt-color-primary);
}

.action {
  color: var(--vt-color-primary);
  cursor: pointer;
}
</style>
