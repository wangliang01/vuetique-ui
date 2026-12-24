<script setup lang="ts">
import { ref } from 'vue'
import { useTheme } from '@vuetique/core'
import { VtBtn, VtCheckbox, VtTextField, VtSwitch } from '@vuetique/ui'

// 运行时换肤：setTheme(主色) 立即派生亮 / 暗令牌并全页生效；setTheme(null) 回到初始主题
const { theme, setTheme } = useTheme()

const presets: { name: string; value: string | null; swatch: string }[] = [
  { name: 'Vuetique 默认紫', value: null, swatch: '#7367F0' },
  { name: '海蓝', value: '#0284c7', swatch: '#016fa8' },
  { name: '紫罗兰', value: '#7c3aed', swatch: '#7e3fed' },
  { name: '玫红', value: '#e11d48', swatch: '#cd1941' },
  { name: '琥珀', value: '#d97706', swatch: '#a05603' }
]

const agreed = ref(true)
</script>

<template>
  <div class="theme-demo">
    <div class="switcher" role="group" aria-label="切换主题色">
      <button
        v-for="preset in presets"
        :key="preset.name"
        type="button"
        class="chip"
        :class="{ 'is-active': theme === preset.value }"
        @click="setTheme(preset.value)"
      >
        <span class="dot" :style="{ background: preset.swatch }" aria-hidden="true" />
        {{ preset.name }}
      </button>
    </div>

    <div class="preview">
      <VtBtn>主要操作</VtBtn>
      <VtBtn variant="tonal">次要操作</VtBtn>
      <VtBtn variant="outlined">描边</VtBtn>
      <VtSwitch :default-value="true" aria-label="启用通知" />
      <VtCheckbox v-model="agreed" label="记住我" />
      <VtTextField placeholder="聚焦看看焦点环" aria-label="示例输入" />
    </div>

    <p class="hint">
      当前 theme：<code>{{ theme ?? 'null（内置默认主题）' }}</code
      >。点击按钮调用 <code>setTheme()</code>，页面中所有 <code>Vt*</code> 组件同时换色。
    </p>
  </div>
</template>

<style scoped>
.theme-demo {
  display: grid;
  gap: 16px;
  width: 100%;
  justify-items: center;
}
.switcher {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  cursor: pointer;
  transition:
    color 0.2s,
    border-color 0.2s,
    background-color 0.2s;
}
.chip:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vt-color-primary);
}
.chip.is-active {
  color: var(--vp-c-text-1);
  border-color: var(--vt-color-primary);
  background: var(--vt-color-primary-soft);
}
.dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
}
.preview {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  width: 100%;
}
.hint {
  margin: 0;
  font-size: 13px;
  color: var(--vp-c-text-3);
  text-align: center;
}
.hint code {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vt-color-primary);
}
</style>
