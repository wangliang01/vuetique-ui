<script setup lang="ts">
import { VtIcon } from '@vuetique/ui'

const semantic = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'high-emphasis',
  'medium-emphasis',
  'disabled'
]

const custom = ['#e83e8c', 'rgb(14 165 233)', 'var(--vt-color-success)']
</script>

<template>
  <div class="stack">
    <div class="group">
      <p class="caption">语义色（走 --vt-color-* 令牌，跟随亮 / 暗主题）</p>
      <div class="row">
        <div v-for="color in semantic" :key="color" class="item">
          <VtIcon icon="tabler-heart" size="24" :color="color" />
          <code>{{ color }}</code>
        </div>
      </div>
    </div>

    <div class="group">
      <p class="caption">任意 CSS 颜色</p>
      <div class="row">
        <div v-for="color in custom" :key="color" class="item">
          <VtIcon icon="tabler-bell" size="24" :color="color" />
          <code>{{ color }}</code>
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
