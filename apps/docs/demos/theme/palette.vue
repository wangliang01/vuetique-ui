<script setup lang="ts">
import { computed, ref } from 'vue'
import { deriveTheme, type ThemePalette } from '@vuetique/core'

// 展示 deriveTheme(seed) 的结果：同一个主色种子派生出的亮 / 暗两套品牌令牌
const seeds = [
  { label: '海蓝 #0284c7', value: '#0284c7' },
  { label: '紫罗兰 #7c3aed', value: '#7c3aed' },
  { label: '玫红 #e11d48', value: '#e11d48' },
  { label: '琥珀 #d97706', value: '#d97706' },
  { label: '中性灰 #71717a', value: '#71717a' }
]
const seed = ref(seeds[0].value)
const derived = computed(() => deriveTheme(seed.value)!)

const rows: [keyof ThemePalette, string][] = [
  ['primary', '--vt-color-primary'],
  ['hover', '--vt-color-primary-hover'],
  ['active', '--vt-color-primary-active'],
  ['soft', '--vt-color-primary-soft'],
  ['onPrimary', '--vt-color-on-primary'],
  ['focusRing', '--vt-color-focus-ring']
]
</script>

<template>
  <div class="palette-demo">
    <div class="seeds" role="group" aria-label="选择种子色">
      <button
        v-for="item in seeds"
        :key="item.value"
        type="button"
        class="chip"
        :class="{ 'is-active': seed === item.value }"
        @click="seed = item.value"
      >
        <span class="dot" :style="{ background: item.value }" aria-hidden="true" />
        {{ item.label }}
      </button>
    </div>

    <div class="panels">
      <div class="panel light">
        <span class="tag">亮色 · :root / .vt-theme-light</span>
        <div v-for="[key, name] in rows" :key="key" class="row">
          <span class="swatch" :style="{ background: derived.light[key] }" aria-hidden="true" />
          <code class="name">{{ name }}</code>
          <code class="value">{{ derived.light[key] }}</code>
        </div>
      </div>

      <div class="panel dark vt-theme-dark">
        <span class="tag">暗色 · .vt-theme-dark</span>
        <div v-for="[key, name] in rows" :key="key" class="row">
          <span class="swatch" :style="{ background: derived.dark[key] }" aria-hidden="true" />
          <code class="name">{{ name }}</code>
          <code class="value">{{ derived.dark[key] }}</code>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.palette-demo {
  display: grid;
  gap: 14px;
  width: 100%;
  justify-items: center;
}
.seeds {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  cursor: pointer;
  transition:
    color 0.2s,
    border-color 0.2s,
    background-color 0.2s;
}
.chip:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-text-3);
}
.chip.is-active {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}
.dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
}
.panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  width: 100%;
}
.panel {
  display: grid;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  align-content: start;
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
  margin-bottom: 2px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  opacity: 0.7;
}
.palette-demo code {
  padding: 0;
  font-weight: inherit;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 0;
}
.row {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
}
.swatch {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid rgb(128 128 128 / 0.35);
}
.name {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  opacity: 0.75;
  white-space: nowrap;
}
.value {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  white-space: nowrap;
}
@media (max-width: 560px) {
  .panels {
    grid-template-columns: 1fr;
  }
  .row {
    grid-template-columns: 22px minmax(0, 1fr);
    row-gap: 2px;
  }
  .swatch {
    grid-row: 1 / span 2;
    align-self: center;
  }
  .value {
    grid-column: 2;
  }
}
</style>
