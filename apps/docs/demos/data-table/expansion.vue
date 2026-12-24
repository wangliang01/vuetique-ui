<script setup lang="ts">
import { ref } from 'vue'
import { VtDataTable } from '@vuetique/ui'

const headers = [
  { title: 'Dessert', key: 'name' },
  { title: 'Calories', key: 'calories', align: 'end' as const }
]

const items = [
  { id: 1, name: 'Frozen Yogurt', calories: 159, note: 'Cold, low sugar' },
  { id: 2, name: 'Ice cream sandwich', calories: 237, note: 'Classic summer snack' },
  { id: 3, name: 'Eclair', calories: 262, note: 'Chocolate glazed' }
]

const expanded = ref<unknown[]>([2])
</script>

<template>
  <div class="demo-panel">
    <VtDataTable v-model:expanded="expanded" :headers="headers" :items="items" show-expand>
      <template #expanded-row="{ item }">
        <tr class="detail-row" data-vt-part="data-table-expanded-row">
          <td colspan="3">{{ item.name }}：{{ item.note }}</td>
        </tr>
      </template>
    </VtDataTable>
    <p class="hint">展开的行：{{ expanded.join(', ') || '无' }}</p>
  </div>
</template>

<style scoped>
.demo-panel {
  display: grid;
  gap: 12px;
  width: 100%;
}

.detail-row > td {
  font-size: 0.875rem;
  color: var(--vt-color-text-muted);
}

.hint {
  margin: 0;
  font-size: 0.875rem;
  color: var(--vt-color-text-muted);
}
</style>
