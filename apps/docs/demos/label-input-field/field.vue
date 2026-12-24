<script setup lang="ts">
import { computed, ref } from 'vue'
import { VtField, VtInput, VtLabel, type TextFieldVariant } from '@vuetique/ui'

const value = ref('')
const focused = ref(false)
const variant = ref<TextFieldVariant>('outlined')
const dirty = computed(() => value.value !== '')

function clear() {
  value.value = ''
}
</script>

<template>
  <div class="stack">
    <div class="toolbar">
      <VtLabel for="field-demo-variant" text="variant" />
      <select id="field-demo-variant" v-model="variant" class="select">
        <option value="filled">filled</option>
        <option value="outlined">outlined</option>
        <option value="solo">solo</option>
        <option value="underlined">underlined</option>
        <option value="plain">plain</option>
      </select>
    </div>

    <VtInput
      id="field-demo"
      :density="'comfortable'"
      hint="字段提示由外层 VtInput 的 details 渲染（id: field-demo-messages）"
      persistent-hint
    >
      <VtField
        id="field-demo"
        label="带清空的自定义控件"
        :variant="variant"
        :active="focused || dirty"
        :dirty="dirty"
        :focused="focused"
        clearable
        prepend-inner-icon="tabler-search"
        append-inner-icon="tabler-calendar"
        @update:focused="focused = $event"
        @click:clear="clear"
      >
        <template #default="{ props: inputProps, focus, blur }">
          <input
            v-bind="inputProps"
            v-model="value"
            type="text"
            placeholder="输入后出现清空按钮"
            @focus="focus"
            @blur="blur"
          />
        </template>
      </VtField>
    </VtInput>

    <span class="hint">
      active / dirty / focused 由外部状态驱动；VtInput 与 VtField 共用 id，aria-describedby
      指向消息元素
    </span>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 420px;
}
.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}
.select {
  padding: 4px 8px;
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
