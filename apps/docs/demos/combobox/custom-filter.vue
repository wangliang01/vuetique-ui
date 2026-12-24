<script setup lang="ts">
import { ref } from 'vue'
import { VtCombobox, type AutocompleteItemData } from '@vuetique/ui'

const city = ref('')
const items = [
  { name: '上海', abbr: 'SH' },
  { name: '北京', abbr: 'BJ' },
  { name: '成都', abbr: 'CD' }
]

function filterByAbbr(value: unknown, query: string, item: AutocompleteItemData): boolean {
  const q = query.toLocaleLowerCase()
  const byName = String(value).toLocaleLowerCase().includes(q)
  const byAbbr = String((item.raw as { abbr?: string })?.abbr ?? '')
    .toLocaleLowerCase()
    .includes(q)
  return byName || byAbbr
}
</script>

<template>
  <div class="row">
    <VtCombobox
      v-model="city"
      :items="items"
      item-title="name"
      item-value="abbr"
      placeholder="匹配 name 或 abbr，也可以直接输入新城市"
      aria-label="城市组合框"
      :custom-filter="filterByAbbr"
    />
    <span class="hint">v-model：{{ city || '（空）' }}</span>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
