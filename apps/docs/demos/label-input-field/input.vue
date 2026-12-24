<script setup lang="ts">
import { ref } from 'vue'
import { VtInput, VtLabel } from '@vuetique/ui'

const value = ref('')
const focused = ref(false)
const required = (v: unknown) => (v ? true : '请输入内容')
</script>

<template>
  <div class="stack">
    <div class="row">
      <VtLabel for="input-demo-hint" text="带提示" />
      <VtInput
        id="input-demo-hint"
        :model-value="value"
        :focused="focused"
        hint="聚焦时显示；清空输入触发 rules 校验"
        :rules="[required]"
        @update:model-value="value = $event ?? ''"
        v-slot="{ id, messagesId }"
      >
        <input
          :id="id.value"
          v-model="value"
          :aria-describedby="messagesId.value"
          class="native-input"
          type="text"
          placeholder="输入点东西"
          @focus="focused = true"
          @blur="focused = false"
        />
      </VtInput>
    </div>

    <div class="row">
      <VtLabel for="input-demo-vertical" text="垂直排布 + compact 密度" />
      <VtInput
        id="input-demo-vertical"
        direction="vertical"
        density="compact"
        prepend-icon="tabler-search"
        append-icon="tabler-filter"
        :error-messages="['这里有一条显式错误']"
        error
        v-slot="{ messagesId }"
      >
        <input
          id="input-demo-vertical"
          :aria-describedby="messagesId.value"
          class="native-input"
          type="text"
          placeholder="prepend / append 图标"
        />
      </VtInput>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 20px;
  width: 100%;
  max-width: 420px;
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
</style>
