<script setup lang="ts">
import { ref } from 'vue'
import { VtDataTable } from '@vuetique/ui'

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

const selected = ref<unknown[]>([1])
</script>

<template>
  <div class="demo-panel">
    <VtDataTable
      v-model="selected"
      :headers="headers"
      :items="items"
      show-select
      items-per-page="3"
    />
    <p class="hint">已选 id：{{ selected.join(', ') }}</p>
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
