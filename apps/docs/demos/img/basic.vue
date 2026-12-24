<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { VtImg } from '@vuetique/ui'

const loaded = ref(false)
</script>

<template>
  <div class="stack">
    <figure class="shot">
      <VtImg
        :src="withBase('/logo.png')"
        alt="Vuetique 标识"
        :aspect-ratio="1"
        class="frame"
        @load="loaded = true"
      />
      <figcaption>aspect-ratio="1" · 512×512 原图</figcaption>
    </figure>

    <figure class="shot">
      <VtImg
        :src="withBase('/icons/palette.svg')"
        alt="设计令牌图标"
        width="120"
        :max-height="160"
        class="frame"
      />
      <figcaption>width="120" · max-height="160"</figcaption>
    </figure>

    <p class="hint">{{ loaded ? '图片已加载' : '等待加载…' }}</p>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 20px;
}
.shot {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
}
.frame {
  width: 180px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
}
figcaption {
  color: var(--vp-c-text-3);
  font-size: 12px;
}
.hint {
  width: 100%;
  margin: 0;
  color: var(--vt-color-text-muted);
  font-size: 12px;
}
</style>
