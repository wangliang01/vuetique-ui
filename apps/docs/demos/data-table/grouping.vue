<script setup lang="ts">
import { ref } from 'vue'
import { VtDataTable } from '@vuetique/ui'

const headers = [
  { title: 'Project', key: 'name' },
  { title: 'Status', key: 'status' },
  { title: 'Owner', key: 'owner' }
]

const items = [
  { id: 1, name: 'Design System', status: 'Professional', owner: 'Alice' },
  { id: 2, name: 'Marketing Site', status: 'Applied', owner: 'Bob' },
  { id: 3, name: 'Admin Panel', status: 'Professional', owner: 'Carol' },
  { id: 4, name: 'Landing Page', status: 'Applied', owner: 'Dave' },
  { id: 5, name: 'Mobile App', status: 'Professional', owner: 'Eve' }
]

const opened = ref<string[]>(['root_status_Applied'])
const selected = ref<unknown[]>([2])
</script>

<template>
  <div class="demo-panel">
    <VtDataTable
      v-model:opened="opened"
      v-model="selected"
      :headers="headers"
      :items="items"
      :group-by="[{ key: 'status' }]"
      show-select
    />
    <p class="hint">
      展开的组：{{ opened.join(', ') || '无' }}；已选 id：{{ selected.join(', ') }}
    </p>
  </div>
</template>

<style scoped>
.demo-panel {
  display: grid;
  gap: 12px;
  width: 100%;
}

.hint {
  margin: 0;
  font-size: 0.875rem;
  color: var(--vt-color-text-muted);
}
</style>
