<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { VtDataTableServer } from '@vuetique/ui'

const headers = [
  { title: 'Dessert', key: 'name' },
  { title: 'Calories', key: 'calories', align: 'end' as const },
  { title: 'Fat (g)', key: 'fat', align: 'end' as const }
]

const allItems = Array.from({ length: 57 }, (_, index) => ({
  id: index + 1,
  name: `Dessert ${index + 1}`,
  calories: 100 + ((index * 37) % 400),
  fat: 1 + ((index * 7) % 30)
}))

const page = ref(1)
const itemsPerPage = ref(5)
const sortBy = ref<{ key: string; order?: 'asc' | 'desc' }[]>([])
const loading = ref(false)
const items = ref<typeof allItems>([])
const total = ref(0)
const lastOptions = ref('')

function fetchPage(options: {
  page: number
  itemsPerPage: number
  sortBy: { key: string; order?: 'asc' | 'desc' }[]
}): void {
  loading.value = true
  lastOptions.value = `page=${options.page}, itemsPerPage=${options.itemsPerPage}, sortBy=${options.sortBy.map((item) => `${item.key}:${item.order}`).join(',') || '—'}`
  setTimeout(() => {
    const sorted = [...allItems].sort((a, b) => {
      for (const sortItem of options.sortBy) {
        const left = a[sortItem.key as keyof typeof a] as number | string
        const right = b[sortItem.key as keyof typeof b] as number | string
        if (left === right) continue
        const result = left > right ? 1 : -1
        return sortItem.order === 'desc' ? -result : result
      }
      return 0
    })
    const start = (options.page - 1) * options.itemsPerPage
    items.value = sorted.slice(start, start + options.itemsPerPage)
    total.value = sorted.length
    loading.value = false
  }, 300)
}

onMounted(() =>
  fetchPage({ page: page.value, itemsPerPage: itemsPerPage.value, sortBy: sortBy.value })
)
</script>

<template>
  <div class="demo-panel">
    <VtDataTableServer
      v-model:page="page"
      v-model:items-per-page="itemsPerPage"
      v-model:sort-by="sortBy"
      :headers="headers"
      :items="items"
      :items-length="total"
      :loading="loading"
      @update:options="fetchPage"
    />
    <p class="hint">{{ lastOptions }}</p>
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
