<script setup lang="ts">
import { VtBreadcrumbs } from '@vuetique/ui'

const items = [
  { title: '首页', href: '/' },
  { title: '组件', href: '/components' },
  { title: '面包屑' }
]

const navItems = [
  { title: 'Help Center', to: '/help-center', class: 'crumb-link' },
  { title: 'how to add product in cart' }
]
</script>

<template>
  <div class="stack">
    <VtBreadcrumbs :items="items" />

    <VtBreadcrumbs :items="navItems" bg-color="surface-muted" divider="›" />

    <VtBreadcrumbs :items="items" active-class="is-current">
      <template #divider>|</template>
      <template #item="{ item, isLast }">
        <a v-if="!isLast" :href="item.href" class="crumb">{{ item.title }}</a>
        <span v-else class="crumb crumb--current">{{ item.title }}</span>
      </template>
    </VtBreadcrumbs>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  width: 100%;
  max-width: 520px;
}
.crumb-link {
  color: var(--vt-color-primary);
}
.crumb {
  color: inherit;
  text-decoration: none;
}
.crumb:hover {
  text-decoration: underline;
}
.crumb--current {
  color: var(--vt-color-text-muted);
}
</style>
