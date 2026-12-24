<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtCarousel, VtCarouselItem } from '@vuetique/ui'

const active = ref(0)
const playing = ref(true)
const slides = ['自动轮播 A', '自动轮播 B', '自动轮播 C']
</script>

<template>
  <div class="demo">
    <VtCarousel
      v-model="active"
      :height="200"
      :cycle="playing"
      :interval="2000"
      :progress="true"
      show-arrows="always"
    >
      <VtCarouselItem v-for="(label, index) in slides" :key="label" :value="index">
        <div class="slide">{{ label }}</div>
      </VtCarouselItem>
    </VtCarousel>
    <div class="actions">
      <VtBtn size="small" variant="tonal" @click="playing = !playing">
        {{ playing ? '暂停轮播' : '开始轮播' }}
      </VtBtn>
      <span class="hint">当前索引：{{ active }}</span>
    </div>
  </div>
</template>

<style scoped>
.demo {
  width: 100%;
  max-width: 560px;
}

.slide {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  font-size: 1.125rem;
  color: var(--vt-color-on-primary);
  background: var(--vt-color-primary);
}

.actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
}

.hint {
  font-size: 0.875rem;
}
</style>
