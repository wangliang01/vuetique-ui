<script setup lang="ts">
import { VtExpansionPanels, VtExpansionPanel } from '@vuetique/ui'

const variants = ['default', 'popout', 'inset', 'flat'] as const
</script>

<template>
  <div class="stack">
    <section v-for="variant in variants" :key="variant">
      <h4>{{ variant }}</h4>
      <VtExpansionPanels :variant="variant">
        <VtExpansionPanel
          value="1"
          title="展开的面板"
          text="popout 会向外扩展，inset 会向内收窄，flat 去掉阴影。"
          in
        />
        <VtExpansionPanel value="2" title="收起的面板" text="点击标题可切换展开状态。" />
      </VtExpansionPanels>
    </section>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 560px;
}
h4 {
  margin: 0 0 8px;
  font-size: 0.9375rem;
  font-weight: 500;
}
</style>
