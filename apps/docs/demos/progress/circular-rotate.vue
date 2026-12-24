<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { VtProgressCircular } from '@vuetique/ui'

const value = ref(0)
const rotations = [0, 90, 180, -90]
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  timer = setInterval(() => {
    value.value = value.value >= 100 ? 0 : value.value + 10
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div>
    <p class="caption">rotate：原点始终在 -90deg，rotate 叠加起始偏移；默认插槽显示数值</p>
    <div class="row">
      <VtProgressCircular
        v-for="rotate in rotations"
        :key="rotate"
        :rotate="rotate"
        :size="70"
        :width="6"
        :model-value="value"
        color="primary"
        :aria-label="`rotate ${rotate}`"
      >
        {{ value }}
      </VtProgressCircular>
    </div>
  </div>
</template>

<style scoped>
.caption {
  margin: 0 0 14px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
}
</style>
