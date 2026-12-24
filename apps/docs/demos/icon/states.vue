<script setup lang="ts">
import { ref } from 'vue'
import { VtIcon } from '@vuetique/ui'

const clicks = ref(0)
</script>

<template>
  <div class="stack">
    <div class="row">
      <span class="line">
        <VtIcon icon="tabler-home" start />
        前置间距（start）
      </span>
      <span class="line">
        后置间距（end）
        <VtIcon icon="tabler-check" end color="success" />
      </span>
    </div>

    <div class="row">
      <button type="button" class="btn" @click="clicks += 1">
        <VtIcon icon="tabler-heart" start color="danger" />
        点赞（{{ clicks }}）
      </button>
      <span class="line">
        <VtIcon icon="tabler-bell" size="20" label="通知" @click="clicks += 1" />
        直接点击图标
      </span>
      <span class="line">
        <VtIcon icon="tabler-trash" disabled label="删除" />
        disabled
      </span>
    </div>

    <div class="row">
      <span class="line">
        <VtIcon icon="tabler-not-a-real-icon">
          <span class="fallback">未知图标 → 回退渲染默认插槽</span>
        </VtIcon>
      </span>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 14px;
  width: 100%;
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}
.line {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--vt-color-text);
  font-size: 14px;
}
.btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
  color: var(--vt-color-text);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}
.fallback {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
