<script setup lang="ts">
import { VtCard, type CardVariant } from '@vuetique/ui'

const items: { variant: CardVariant; hint: string; color?: string }[] = [
  { variant: 'elevated', hint: '默认：surface 背景 + elevation 6' },
  { variant: 'flat', hint: 'surface 背景、无阴影' },
  { variant: 'outlined', hint: '透明底 + thin 边框' },
  { variant: 'tonal', color: 'primary', hint: 'color 文字 + 16% 同色叠层' },
  { variant: 'text', hint: '透明底、无边框' },
  { variant: 'plain', hint: '透明底，默认 62% 不透明度' }
]
</script>

<template>
  <div class="grid variants">
    <VtCard
      v-for="item in items"
      :key="item.variant"
      :variant="item.variant"
      :color="item.color"
      :title="item.variant"
      :text="item.hint"
    />
  </div>
</template>

<style scoped>
.variants {
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}
</style>
