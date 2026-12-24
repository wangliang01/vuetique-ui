<script setup lang="ts">
import { ref } from 'vue'
import { VtRating } from '@vuetique/ui'

const rating = ref(3)
const labels = ['很不满意', '不满意', '一般', '满意', '非常满意']
</script>

<template>
  <div class="stack">
    <VtRating
      v-model="rating"
      :item-labels="labels"
      item-label-position="bottom"
      aria-label="带说明文字的评分"
    />
    <p class="hint">说明文字也可以放在上方（item-label-position="top"）</p>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 10px;
}
.hint {
  margin: 0;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
