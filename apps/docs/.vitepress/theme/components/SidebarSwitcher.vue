<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, withBase } from 'vitepress'

const route = useRoute()

const active = computed(() => {
  const path = route.path
  if (path.startsWith('/guide/')) return 'guide'
  if (path.startsWith('/components/')) return 'components'
  if (path.startsWith('/skins/')) return 'skins'
  return ''
})

const tabs = [
  { key: 'guide', label: '指南', link: '/guide/what-is-vuetique' },
  { key: 'components', label: '组件', link: '/components/button' },
  { key: 'skins', label: '皮肤', link: '/skins/default' }
] as const
</script>

<template>
  <div class="vt-side-switcher" role="navigation" aria-label="文档栏目切换">
    <a
      v-for="tab in tabs"
      :key="tab.key"
      :href="withBase(tab.link)"
      class="vt-side-switcher__tab"
      :class="{ 'is-active': active === tab.key }"
    >
      {{ tab.label }}
    </a>
  </div>
</template>
