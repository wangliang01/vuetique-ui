<script setup lang="ts">
import { ref } from 'vue'
import { VtSelect, VtSwitch } from '@vuetique/ui'

const items = [
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' }
]
const lightValue = ref('east')
const darkValue = ref('east')
</script>

<template>
  <div class="pair">
    <div class="panel light vt-theme-light">
      <span class="tag">.vt-theme-light（浅色）</span>
      <div class="row">
        <VtSwitch :default-value="true" aria-label="浅色开关" />
        <VtSelect v-model="lightValue" :items="items" aria-label="浅色选择" />
      </div>
    </div>
    <div class="panel dark vt-theme-dark">
      <span class="tag">.vt-theme-dark</span>
      <div class="row">
        <VtSwitch :default-value="true" aria-label="深色开关" />
        <VtSelect v-model="darkValue" :items="items" aria-label="深色选择" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
}
.panel {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  display: grid;
  gap: 12px;
  justify-items: start;
}
.light {
  background: #ffffff;
  color: #18181b;
}
.dark {
  background: var(--vt-color-surface);
  color: var(--vt-color-text);
  border-color: var(--vt-color-border);
}
.tag {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  opacity: 0.65;
}
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
@media (max-width: 560px) {
  .pair {
    grid-template-columns: 1fr;
  }
}
</style>
