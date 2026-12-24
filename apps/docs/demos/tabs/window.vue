<script setup lang="ts">
import { ref } from 'vue'
import { VtWindow, VtWindowItem } from '@vuetique/ui'

const active = ref<string | number>('slide-1')
const windowRef = ref<InstanceType<typeof VtWindow> | null>(null)

const transitionEnabled = ref(true)
const reverse = ref(false)
const touch = ref(true)
const continuous = ref(false)

const slides = [
  { value: 'slide-1', title: '第一张幻灯片', body: '点击下方按钮或左右滑动切换。' },
  { value: 'slide-2', title: '第二张幻灯片', body: '激活项带有 data-state="active"。' },
  { value: 'slide-3', title: '第三张幻灯片', body: '勾选“连续循环”后首尾可以互相跳转。' }
]
</script>

<template>
  <div class="window-demo">
    <div class="window-demo__toolbar">
      <button type="button" aria-label="上一张" @click="windowRef?.prev()">上一张</button>
      <span class="window-demo__current">当前：{{ active }}</span>
      <button type="button" aria-label="下一张" @click="windowRef?.next()">下一张</button>
    </div>

    <VtWindow
      ref="windowRef"
      v-model="active"
      :transition="transitionEnabled ? 'v-window-x-transition' : false"
      :reverse="reverse"
      :touch="touch"
      :continuous="continuous"
      class="window-demo__window"
    >
      <VtWindowItem v-for="slide in slides" :key="slide.value" :value="slide.value">
        <h3>{{ slide.title }}</h3>
        <p>{{ slide.body }}</p>
      </VtWindowItem>
    </VtWindow>

    <div class="window-demo__options">
      <label>
        <input v-model="transitionEnabled" type="checkbox" />
        启用过渡（取消则等价于模板里的 disable-tab-transition）
      </label>
      <label>
        <input v-model="reverse" type="checkbox" />
        reverse（反向过渡）
      </label>
      <label>
        <input v-model="touch" type="checkbox" />
        touch（启用触摸滑动）
      </label>
      <label>
        <input v-model="continuous" type="checkbox" />
        continuous（首尾连续循环）
      </label>
    </div>
  </div>
</template>

<style scoped>
.window-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 600px;
}

.window-demo__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.window-demo__toolbar button {
  padding: 6px 12px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-sm);
  background: var(--vt-color-surface);
  color: inherit;
  cursor: pointer;
}

.window-demo__current {
  color: var(--vt-color-on-surface-variant);
  font-size: 0.875rem;
}

.window-demo__window {
  min-height: 140px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
}

.window-demo__window h3 {
  margin: 0 0 8px;
  font-size: 1rem;
}

.window-demo__window p {
  margin: 0;
}

.window-demo__options {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.875rem;
}

.window-demo__options label {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
