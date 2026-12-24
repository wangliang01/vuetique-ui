<script setup lang="ts">
import { reactive } from 'vue'
import { VtTab, VtTabs } from '@vuetique/ui'

const aligns = ['start', 'title', 'center', 'end'] as const

const active = reactive<Record<(typeof aligns)[number], string | number>>({
  start: 'one',
  title: 'one',
  center: 'one',
  end: 'one'
})

const labels: Record<(typeof aligns)[number], string> = {
  start: 'start —— 靠起始边',
  title: 'title —— 与标题文字对齐',
  center: 'center —— 居中',
  end: 'end —— 靠结束边'
}

const items = [
  { value: 'one', text: '概览' },
  { value: 'two', text: '活动' },
  { value: 'three', text: '成员' }
]

const growActive = reactive({ one: 'one' })
</script>

<template>
  <div class="align-demo">
    <div v-for="align in aligns" :key="align" class="align-demo__row">
      <span class="align-demo__label">{{ labels[align] }}</span>
      <VtTabs v-model="active[align]" :align-tabs="align" density="compact">
        <VtTab
          v-for="(item, index) in items"
          :key="item.value"
          :value="item.value"
          :text="item.text"
          :prepend-icon="index === 0 ? 'tabler-home' : undefined"
        />
      </VtTabs>
    </div>

    <div class="align-demo__row">
      <span class="align-demo__label">grow —— 标签等分整行宽度</span>
      <VtTabs v-model="growActive.one" grow density="compact">
        <VtTab v-for="item in items" :key="item.value" :value="item.value" :text="item.text" />
      </VtTabs>
    </div>
  </div>
</template>

<style scoped>
.align-demo {
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  max-width: 640px;
}

.align-demo__row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.align-demo__label {
  color: var(--vt-color-on-surface-variant);
  font-size: 0.8125rem;
}
</style>
