<script setup lang="ts">
/**
 * 自定义 Layout：
 * 注入顶部极光背景、顶栏版本徽标、侧边栏栏目切换、文档眉标与 Hero Eyebrow
 */
import DefaultTheme from 'vitepress/theme'
import DocHeader from './components/DocHeader.vue'
import SidebarSwitcher from './components/SidebarSwitcher.vue'

declare const __VUETIQUE_VERSION__: string
const version = __VUETIQUE_VERSION__
</script>

<template>
  <DefaultTheme.Layout>
    <template #layout-top>
      <div class="vt-aurora" aria-hidden="true" />
    </template>

    <template #nav-bar-title-after>
      <span class="vt-nav-ver">v{{ version }}</span>
    </template>

    <template #sidebar-nav-before>
      <SidebarSwitcher />
    </template>

    <template #home-hero-info-before>
      <div class="vt-hero-eyebrow">
        <span class="vt-hero-eyebrow__dot" aria-hidden="true" />
        <span>Vue 3.5 · Headless Primitives &amp; Theme Tokens</span>
      </div>
    </template>

    <template #doc-before>
      <DocHeader />
    </template>
  </DefaultTheme.Layout>
</template>
