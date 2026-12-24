<script setup lang="ts">
import { computed, ref } from 'vue'
import { VtCheckbox } from '@vuetique/ui'

const items = ref([
  { label: '邮件通知', checked: true },
  { label: '短信通知', checked: false },
  { label: '站内信', checked: true }
])

const checkedCount = computed(() => items.value.filter((item) => item.checked).length)
const allChecked = computed(() => checkedCount.value === items.value.length)
const someChecked = computed(() => checkedCount.value > 0 && !allChecked.value)

function toggleAll(checked: boolean) {
  items.value.forEach((item) => (item.checked = checked))
}
</script>

<template>
  <div class="stack">
    <VtCheckbox
      :model-value="allChecked"
      :indeterminate="someChecked"
      label="全部通知渠道"
      @update:model-value="toggleAll"
    />
    <div class="list">
      <VtCheckbox
        v-for="item in items"
        :key="item.label"
        v-model="item.checked"
        :label="item.label"
      />
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 10px;
}
.list {
  display: grid;
  gap: 8px;
  padding-left: 26px;
}
</style>
