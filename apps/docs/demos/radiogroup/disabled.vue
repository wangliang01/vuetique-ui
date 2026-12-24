<script setup lang="ts">
import { VtRadioGroup, type RadioOption } from '@vuetique/ui'

const withDisabled: RadioOption[] = [
  { label: '标准版', value: 'standard' },
  { label: '企业版（联系销售）', value: 'enterprise', disabled: true },
  { label: '私有化部署', value: 'self-hosted' }
]
const allDisabled: RadioOption[] = [
  { label: '选项一', value: 'a' },
  { label: '选项二', value: 'b' }
]
</script>

<template>
  <div class="grid">
    <div class="cell">
      <code>单项禁用</code>
      <VtRadioGroup
        :options="withDisabled"
        default-value="standard"
        aria-label="版本（单项禁用）"
      />
      <span class="hint">方向键会跳过禁用的「企业版」</span>
    </div>
    <div class="cell">
      <code>整组禁用</code>
      <VtRadioGroup :options="allDisabled" default-value="a" disabled aria-label="整组禁用" />
      <span class="hint">disabled：点击与键盘都不生效</span>
    </div>
  </div>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  width: 100%;
  max-width: 560px;
}
.cell {
  display: grid;
  gap: 8px;
  align-content: start;
  justify-items: start;
}
.cell code {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.hint {
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
