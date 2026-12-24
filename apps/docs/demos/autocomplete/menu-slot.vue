<script setup lang="ts">
import { ref } from 'vue'
import { SelectItem } from '@vuetique/core'
import { VtAutocomplete } from '@vuetique/ui'

const value = ref('team')
const plans = [
  { name: 'Starter', desc: '个人项目 · 3 个成员', id: 'starter' },
  { name: 'Team', desc: '小团队 · 20 个成员', id: 'team' },
  { name: 'Enterprise', desc: '不限成员 · 专属支持', id: 'enterprise' }
]
</script>

<template>
  <div class="row">
    <VtAutocomplete
      v-model="value"
      :items="plans"
      item-title="name"
      item-value="id"
      class="plan-autocomplete"
      :menu-props="{ maxHeight: 180, class: 'custom-menu', minWidth: 280 }"
      placeholder="搜索套餐"
      aria-label="套餐自动补全"
    >
      <template #menu="{ items }">
        <SelectItem
          v-for="item in items"
          :key="item.key"
          :value="item.key"
          :text-value="item.title"
          :disabled="item.disabled"
          class="vt-autocomplete-item"
        >
          <span class="plan-text">
            <span class="plan-name">{{ item.title }}</span>
            <span class="plan-desc">{{ (item.item as any).desc }}</span>
          </span>
        </SelectItem>
      </template>
    </VtAutocomplete>
    <span class="hint">v-model：{{ value || '（空）' }}</span>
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

.plan-autocomplete :deep(.vt-autocomplete-content) {
  padding: 6px;
}

.plan-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  text-align: left;
}
.plan-name {
  font-weight: 600;
  line-height: 1.3;
}
.plan-desc {
  color: var(--vp-c-text-3);
  font-size: 12px;
  font-weight: 400;
  line-height: 1.3;
}
</style>
