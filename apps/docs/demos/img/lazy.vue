<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { VtImg } from '@vuetique/ui'

const events = ref<string[]>([])

function log(name: string, src: string) {
  const path = src.replace(/^https?:\/\/[^/]+/, '')
  events.value = [...events.value.slice(-4), `${name} → ${path || '(空)'}`]
}
</script>

<template>
  <div class="stack">
    <div class="grid">
      <figure>
        <VtImg
          :src="withBase('/icons/layers.svg')"
          alt="默认懒加载"
          :aspect-ratio="1"
          class="tile"
          @loadstart="log('loadstart', $event)"
          @load="log('load', $event)"
        />
        <figcaption>默认：进入视口后加载</figcaption>
      </figure>
      <figure>
        <VtImg
          :src="withBase('/icons/bolt.svg')"
          alt="eager 立即加载"
          eager
          :aspect-ratio="1"
          class="tile"
          @loadstart="log('loadstart', $event)"
          @load="log('load', $event)"
        />
        <figcaption>eager：挂载后立即加载</figcaption>
      </figure>
    </div>

    <div class="log" aria-live="polite">
      <p v-if="events.length === 0" class="muted">等待图片事件…</p>
      <template v-else>
        <p v-for="event in events" :key="event" class="muted">{{ event }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}
.grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
figure {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
}
.tile {
  width: 96px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
}
figcaption {
  color: var(--vp-c-text-3);
  font-size: 12px;
}
.log {
  min-height: 68px;
  padding: 8px 12px;
  border: 1px dashed var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface-muted);
}
.muted {
  margin: 2px 0;
  color: var(--vt-color-text-muted);
  font-family: var(--vp-font-family-mono, monospace);
  font-size: 12px;
}
</style>
