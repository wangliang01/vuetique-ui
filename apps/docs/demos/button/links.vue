<script setup lang="ts">
import { VtBtn } from '@vuetique/ui'
</script>

<template>
  <div class="stack">
    <div class="line">
      <VtBtn href="https://vuetifyjs.com" target="_blank" rel="noopener noreferrer">
        外链 href
      </VtBtn>
      <VtBtn to="/components/text-field" variant="tonal" append-icon="tabler-arrow-right">
        站内 to
      </VtBtn>
      <VtBtn to="/components/select" variant="outlined">RouterLink 导航</VtBtn>
    </div>
    <div class="line">
      <VtBtn href="#links" disabled>禁用链接</VtBtn>
      <span class="hint">有 RouterLink 时 to 走客户端导航；无 router 时字符串 to 退化为 href</span>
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
