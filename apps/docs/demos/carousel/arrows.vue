<script setup lang="ts">
import { computed, ref } from 'vue'
import { VtBtn, VtCarousel, VtCarouselItem } from '@vuetique/ui'

type ArrowMode = 'always' | 'hover' | false

const mode = ref<ArrowMode>('always')
const continuous = ref(false)
const hideDelimiters = ref(false)
const active = ref(0)

const options: { label: string; value: ArrowMode }[] = [
  { label: '始终显示', value: 'always' },
  { label: '悬停显示', value: 'hover' },
  { label: '隐藏箭头', value: false }
]

const slides = ['第一张', '第二张', '第三张']
const modeLabel = computed(() => options.find((option) => option.value === mode.value)?.label ?? '')
</script>

<template>
  <div class="demo">
    <div class="toolbar">
      <VtBtn
        v-for="option in options"
        :key="String(option.value)"
        size="small"
        :variant="mode === option.value ? 'flat' : 'tonal'"
        @click="mode = option.value"
      >
        {{ option.label }}
      </VtBtn>
      <VtBtn size="small" variant="tonal" @click="continuous = !continuous">
        {{ continuous ? '循环：开' : '循环：关' }}
      </VtBtn>
      <VtBtn size="small" variant="tonal" @click="hideDelimiters = !hideDelimiters">
        {{ hideDelimiters ? '显示指示点' : '隐藏指示点' }}
      </VtBtn>
    </div>
    <VtCarousel
      v-model="active"
      :height="200"
      :show-arrows="mode"
      :continuous="continuous"
      :hide-delimiters="hideDelimiters"
    >
      <VtCarouselItem v-for="(label, index) in slides" :key="label" :value="index">
        <div class="slide">{{ label }}</div>
      </VtCarouselItem>
    </VtCarousel>
    <p class="hint">
      箭头策略：{{ modeLabel }}；循环：{{ continuous ? '开' : '关' }}；当前索引：{{ active }}
    </p>
  </div>
</template>

<style scoped>
.demo {
  width: 100%;
  max-width: 560px;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.slide {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  font-size: 1.125rem;
  color: var(--vt-color-primary);
  background: var(--vt-color-primary-soft);
}

.hint {
  margin: 12px 0 0;
  font-size: 0.875rem;
}
</style>
