<script setup lang="ts">
import { ref } from 'vue'
import { VtRating } from '@vuetique/ui'

const rating = ref(4.5)
</script>

<template>
  <div class="stack">
    <VtRating v-model="rating" half-increments aria-label="半星评分" />
    <p class="hint">当前评分：{{ rating }}（可取 0.5 的整数倍）</p>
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
