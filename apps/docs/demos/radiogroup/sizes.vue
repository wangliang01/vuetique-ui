<script setup lang="ts">
import { VtRadioGroup, type RadioOption } from '@vuetique/ui'

const options: RadioOption[] = [
  { label: '选项 A', value: 'a' },
  { label: '选项 B', value: 'b' }
]
</script>

<template>
  <div class="grid">
    <div class="cell">
      <code>compact</code>
      <VtRadioGroup
        :options="options"
        default-value="a"
        density="compact"
        aria-label="紧凑单选组"
      />
    </div>
    <div class="cell">
      <code>comfortable</code>
      <VtRadioGroup
        :options="options"
        default-value="a"
        density="comfortable"
        aria-label="舒适单选组"
      />
    </div>
    <div class="cell">
      <code>default</code>
      <VtRadioGroup
        :options="options"
        default-value="a"
        density="default"
        aria-label="默认单选组"
      />
    </div>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
  width: 100%;
  max-width: 520px;
}
.cell {
  display: grid;
  gap: 6px;
  align-content: start;
}
.cell code {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
