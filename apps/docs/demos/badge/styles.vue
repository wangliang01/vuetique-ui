<script setup lang="ts">
import { VtBadge, VtIcon } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <div class="item">
      <VtBadge content="5" bordered>
        <span class="box">bordered</span>
      </VtBadge>
      <code>bordered</code>
    </div>

    <div class="item">
      <VtBadge inline content="5" color="success">
        <span class="box">inline</span>
      </VtBadge>
      <code>inline</code>
    </div>

    <div class="item">
      <VtBadge icon="tabler-lock-open" color="info">
        <span class="box">icon</span>
      </VtBadge>
      <code>icon</code>
    </div>

    <div class="item">
      <VtBadge>
        <template #badge>
          <VtIcon icon="tabler-bulb" />
        </template>
        <span class="box">badge 插槽</span>
      </VtBadge>
      <code>#badge</code>
    </div>

    <div class="item">
      <VtBadge dot bordered color="success">
        <span class="box">dot</span>
      </VtBadge>
      <code>dot + bordered</code>
    </div>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  padding: 8px 4px;
}
.item {
  display: grid;
  justify-items: center;
  gap: 10px;
}
.item code {
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 84px;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
  color: var(--vt-color-text);
  font-size: var(--vt-font-size-sm);
}
</style>
