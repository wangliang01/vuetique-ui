<script setup lang="ts">
import { VtBtn, VtMenu } from '@vuetique/ui'
</script>

<template>
  <div class="row">
    <VtMenu open-on-hover :open-delay="120" :close-delay="200">
      <template #activator="{ props, isActive }">
        <VtBtn v-bind="props" :variant="isActive ? 'tonal' : 'outlined'">悬停打开</VtBtn>
      </template>
      <div class="menu-panel">
        默认延迟 300ms / 250ms，这里调成 120ms / 200ms。<br />
        移入浮层会取消关闭计时。
      </div>
    </VtMenu>
    <VtMenu open-on-hover>
      <template #activator="{ props }">
        <VtBtn v-bind="props" variant="outlined">默认延迟</VtBtn>
      </template>
      <div class="menu-panel">悬停 300ms 后打开，移出 250ms 后关闭。</div>
    </VtMenu>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.menu-panel {
  width: 220px;
  padding: 10px 12px;
  font-size: 13px;
  line-height: 1.6;
}
</style>
