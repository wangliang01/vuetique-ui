<script setup lang="ts">
import { ref } from 'vue'
import { SelectItem } from '@vuetique/core'
import { VtSelect } from '@vuetique/ui'

const plans = [
  { title: 'Starter', desc: '个人项目 · 3 个成员', value: 'starter' },
  { title: 'Team', desc: '小团队 · 20 个成员', value: 'team' },
  { title: 'Enterprise', desc: '不限成员 · 专属支持', value: 'enterprise' }
]
const value = ref('team')
</script>

<template>
  <VtSelect
    v-model="value"
    :items="plans"
    item-title="title"
    item-value="value"
    class="plan-select"
    :menu-props="{ contentClass: 'plan-content', minWidth: 260 }"
    aria-label="套餐选择"
  >
    <template #menu="{ items }">
      <SelectItem
        v-for="plan in items"
        :key="plan.key"
        :value="plan.key"
        :text-value="plan.title"
        class="vt-select-item"
      >
        <span class="plan-text">
          <span class="plan-name">{{ plan.title }}</span>
          <span class="plan-desc">{{ plan.item.desc }}</span>
        </span>
        <span class="vt-select-item-indicator" aria-hidden="true">✓</span>
      </SelectItem>
    </template>
  </VtSelect>
</template>

<style scoped>
.plan-select {
  display: inline-block;
}
.plan-select :deep(.vt-select-trigger) {
  min-width: 260px;
  height: auto;
  padding-top: 8px;
  padding-bottom: 8px;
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
