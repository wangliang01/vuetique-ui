<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtBtnToggle } from '@vuetique/ui'

// AppCardCode 的写法：mandatory + compact，按钮级 variant / color 跟随选中态切换
const lang = ref('ts')
</script>

<template>
  <div class="stack">
    <VtBtnToggle v-model="lang" mandatory density="compact" aria-label="代码语言">
      <VtBtn
        value="ts"
        icon="tabler-code"
        aria-label="TypeScript"
        :variant="lang === 'ts' ? 'tonal' : 'text'"
        :color="lang === 'ts' ? 'primary' : ''"
      />
      <VtBtn
        value="js"
        icon="tabler-brand-javascript"
        aria-label="JavaScript"
        :variant="lang === 'js' ? 'tonal' : 'text'"
        :color="lang === 'js' ? 'primary' : ''"
      />
    </VtBtnToggle>
    <span class="hint">mandatory：保留一项选中；value：{{ lang }}</span>
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
