<script setup lang="ts">
import { withBase } from 'vitepress'
import { VtImg } from '@vuetique/ui'
</script>

<template>
  <div class="compare">
    <figure>
      <VtImg
        :src="withBase('/logo.png')"
        alt="Vuetique 标识（cover）"
        cover
        :aspect-ratio="2"
        class="frame"
      />
      <figcaption>cover · 铺满并裁切两侧</figcaption>
    </figure>
    <figure>
      <VtImg
        :src="withBase('/logo.png')"
        alt="Vuetique 标识（contain）"
        :aspect-ratio="2"
        class="frame"
      />
      <figcaption>默认 contain · 完整显示</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.compare {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  width: 100%;
}
figure {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
}
.frame {
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface-muted);
}
figcaption {
  color: var(--vp-c-text-3);
  font-size: 12px;
}
</style>
