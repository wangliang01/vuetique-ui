<script setup lang="ts">
import { VtBtn } from '@vuetique/ui'

const sizes = ['x-small', 'small', 'default', 'large', 'x-large'] as const
</script>

<template>
  <div class="stack">
    <div class="line">
      <VtBtn v-for="size in sizes" :key="size" :size="size">{{ size }}</VtBtn>
    </div>
    <div class="line">
      <VtBtn size="44" aria-label="44px 图标按钮" icon="tabler-settings" />
      <span class="hint">size 也可以传数字，按 px 设置宽高</span>
    </div>
    <div class="block-wrap">
      <VtBtn block>block：撑满容器宽度</VtBtn>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  width: 100%;
  max-width: 420px;
}
.line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
.block-wrap {
  max-width: 320px;
}
</style>
