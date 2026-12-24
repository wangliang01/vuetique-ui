<script setup lang="ts">
import { ref } from 'vue'
import { VtSlideGroup, VtSlideGroupItem } from '@vuetique/ui'

// AppStepper 的纵向写法：direction="vertical" + show-arrows + 数值索引 v-model
const currentStep = ref(0)
const steps = ['选择模板', '填写信息', '确认配置', '上传素材', '预览效果', '发布上线']
</script>

<template>
  <div class="stack">
    <VtSlideGroup
      v-model="currentStep"
      show-arrows="always"
      direction="vertical"
      mandatory
      aria-label="发布步骤"
      class="steps"
    >
      <VtSlideGroupItem
        v-for="(step, index) in steps"
        :key="step"
        :value="index"
        v-slot="{ isSelected, toggle }"
      >
        <button
          type="button"
          class="step"
          :class="{ active: isSelected }"
          :aria-pressed="isSelected"
          @click="toggle"
        >
          <span class="index">{{ index + 1 }}</span>
          {{ step }}
        </button>
      </VtSlideGroupItem>
    </VtSlideGroup>
    <span class="hint">当前步骤：{{ currentStep + 1 }} / {{ steps.length }}</span>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.steps {
  max-width: 280px;
  max-height: 188px;
}
.step {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  margin-bottom: 8px;
  padding: 0 14px;
  font: inherit;
  color: var(--vt-color-text);
  background: var(--vt-color-surface);
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  cursor: pointer;
}
.step.active {
  color: var(--vt-color-primary);
  border-color: var(--vt-color-primary);
  background: var(--vt-color-primary-soft);
}
.index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: var(--vt-radius-full);
  background: var(--vt-color-surface-muted);
  font-size: 12px;
}
.step.active .index {
  color: var(--vt-color-on-primary);
  background: var(--vt-color-primary);
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
