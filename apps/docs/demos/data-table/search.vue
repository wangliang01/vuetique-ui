<script setup lang="ts">
import { ref } from 'vue'
import { VtDataTable, VtTextField } from '@vuetique/ui'

const headers = [
  { title: 'Dessert', key: 'name' },
  { title: 'Calories', key: 'calories', align: 'end' as const }
]

const items = [
  { id: 1, name: 'Frozen Yogurt', calories: 159 },
  { id: 2, name: 'Ice cream sandwich', calories: 237 },
  { id: 3, name: 'Eclair', calories: 262 },
  { id: 4, name: 'Cupcake', calories: 305 },
  { id: 5, name: 'Gingerbread', calories: 356 }
]

const search = ref('')
const options = ref('')
</script>

<template>
  <div class="demo-panel">
    <VtTextField v-model="search" placeholder="搜索甜点…" density="compact" hide-details />
    <VtDataTable
      :headers="headers"
      :items="items"
      :search="search"
      items-per-page="2"
      @update:options="(value) => (options = `page=${value.page}, search=${value.search}`)"
    />
    <p class="hint">{{ options }}</p>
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
