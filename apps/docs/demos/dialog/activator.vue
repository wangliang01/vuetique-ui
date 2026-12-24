<script setup lang="ts">
import { VtBtn, VtCard, VtCardText, VtDialog } from '@vuetique/ui'
</script>

<template>
  <VtDialog max-width="420" aria-label="使用 activator 插槽">
    <template #activator="{ props, isActive }">
      <VtBtn v-bind="props" :variant="isActive ? 'tonal' : 'elevated'">用插槽触发</VtBtn>
    </template>
    <VtCard>
      <VtCardText>
        <p class="text">插槽作用域的 props 已包含点击切换与 aria-haspopup / aria-expanded。</p>
        <p class="text">再次点击触发器或点遮罩即可关闭。</p>
      </VtCardText>
    </VtCard>
  </VtDialog>
</template>

<style scoped>
.text {
  margin: 0 0 12px;
  font-size: 14px;
}
.text:last-child {
  margin-bottom: 0;
}
</style>
