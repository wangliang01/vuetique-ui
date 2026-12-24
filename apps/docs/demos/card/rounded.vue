<script setup lang="ts">
import { VtCard, type CardRounded } from '@vuetique/ui'

const items: { value?: CardRounded; label: string }[] = [
  { value: undefined, label: '默认（6px）' },
  { value: false, label: 'false / 0' },
  { value: 'sm', label: 'sm' },
  { value: 'lg', label: 'lg' },
  { value: 'xl', label: 'xl' },
  { value: 'pill', label: 'pill' },
  { value: 'shaped', label: 'shaped' }
]
</script>

<template>
  <div class="grid roundings">
    <VtCard
      v-for="item in items"
      :key="item.label"
      :rounded="item.value"
      :title="item.label"
      text="圆角示例"
    />
  </div>
</template>

<style scoped>
.roundings {
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 18px;
}
</style>
