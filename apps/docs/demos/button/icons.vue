<script setup lang="ts">
import { VtBtn } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <div class="line">
      <VtBtn prepend-icon="tabler-plus">新建项目</VtBtn>
      <VtBtn variant="tonal" prepend-icon="tabler-download" append-icon="tabler-chevron-down">
        导出报表
      </VtBtn>
      <VtBtn color="danger" prepend-icon="tabler-trash">删除</VtBtn>
    </div>
    <div class="line">
      <VtBtn icon="tabler-search" aria-label="搜索" variant="tonal" />
      <VtBtn icon="tabler-settings" aria-label="设置" variant="outlined" />
      <VtBtn icon="tabler-dots-vertical" aria-label="更多操作" variant="text" />
      <VtBtn icon aria-label="自定义图标">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path
            d="M8 3v10M3 8h10"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      </VtBtn>
      <span class="hint">图标按钮需要 aria-label；prepend / append 插槽优先于同名 prop</span>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
}
.line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
