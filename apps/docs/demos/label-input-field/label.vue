<script setup lang="ts">
import { ref } from 'vue'
import { VtLabel } from '@vuetique/ui'

const email = ref('')
const clicks = ref(0)
</script>

<template>
  <div class="stack">
    <div class="row">
      <VtLabel for="label-demo-email" text="邮箱" />
      <input
        id="label-demo-email"
        v-model="email"
        class="native-input"
        type="email"
        placeholder="name@example.com"
      />
      <span class="hint">for 指向下方 input 的 id，点击标签即可聚焦</span>
    </div>

    <div class="row">
      <VtLabel for="label-demo-slot" @click="clicks++">
        <strong>自定义插槽</strong>
      </VtLabel>
      <input
        id="label-demo-slot"
        class="native-input"
        type="text"
        placeholder="默认插槽可放任意 HTML"
      />
      <span class="hint">传入 onClick 会追加 .vt-label--clickable（已点击 {{ clicks }} 次）</span>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 360px;
}
.row {
  display: grid;
  gap: 6px;
}
.native-input {
  box-sizing: border-box;
  width: 100%;
  padding: 8px 12px;
  font: inherit;
  color: inherit;
  background: var(--vt-color-surface);
  border: 1px solid var(--vt-color-text-muted);
  border-radius: var(--vt-radius-md);
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
