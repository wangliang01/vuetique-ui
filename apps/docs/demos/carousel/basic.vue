<script setup lang="ts">
import { ref } from 'vue'
import { VtCarousel, VtCarouselItem } from '@vuetique/ui'

const active = ref(0)
const slides = [
  { title: '第一张', text: '使用 v-model 绑定当前索引，箭头与指示点同步更新。' },
  { title: '第二张', text: '不传 value 时，VtCarouselItem 按注册顺序自动取索引。' },
  { title: '第三张', text: '默认 continuous=true，首尾循环切换。' }
]
</script>

<template>
  <div class="demo">
    <VtCarousel v-model="active" :height="220" show-arrows="always">
      <VtCarouselItem v-for="(slide, index) in slides" :key="index" :value="index">
        <div class="slide">
          <h4>{{ slide.title }}</h4>
          <p>{{ slide.text }}</p>
        </div>
      </VtCarouselItem>
    </VtCarousel>
    <p class="status">当前：第 {{ active + 1 }} / {{ slides.length }} 张</p>
  </div>
</template>

<style scoped>
.demo {
  width: 100%;
  max-width: 560px;
}

.slide {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 24px;
  text-align: center;
  color: var(--vt-color-primary);
  background: var(--vt-color-primary-soft);
}

.slide h4,
.slide p {
  margin: 0;
}

.status {
  margin: 12px 0 0;
  font-size: 0.875rem;
}
</style>
