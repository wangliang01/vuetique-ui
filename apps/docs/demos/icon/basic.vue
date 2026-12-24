<script setup lang="ts">
import { VtIcon } from '@vuetique/ui'

const groups = [
  {
    label: 'tabler',
    icons: [
      'tabler-home',
      'tabler-user',
      'tabler-bell',
      'tabler-heart',
      'tabler-search',
      'tabler-settings'
    ]
  },
  {
    label: 'mdi',
    icons: ['mdi-account', 'mdi-github']
  },
  {
    label: 'fa',
    icons: ['fa-user', 'fa-heart', 'fa-star', 'fa-check', 'fa-circle']
  }
]
</script>

<template>
  <div class="stack">
    <div v-for="group in groups" :key="group.label" class="group">
      <p class="caption">{{ group.label }}</p>
      <div class="row">
        <div v-for="icon in group.icons" :key="icon" class="item">
          <VtIcon :icon="icon" size="24" />
          <code>{{ icon }}</code>
        </div>
      </div>
    </div>

    <div class="group">
      <p class="caption">其他写法：Iconify 规范名与默认插槽文本</p>
      <div class="row">
        <div class="item">
          <VtIcon icon="tabler:home" size="24" />
          <code>icon="tabler:home"</code>
        </div>
        <div class="item">
          <VtIcon size="24">tabler-mail</VtIcon>
          <code>&lt;VtIcon&gt;tabler-mail&lt;/VtIcon&gt;</code>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
}
.group {
  display: grid;
  gap: 8px;
}
.caption {
  margin: 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
  color: var(--vt-color-text);
}
.item code {
  font-size: 12px;
}
</style>
