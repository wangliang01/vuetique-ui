<script setup lang="ts">
import { ref } from 'vue'
import { VtAutocomplete, VtForm, VtFormField } from '@vuetique/ui'

const region = ref<string | null>(null)
const result = ref('')

const items = [
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' },
  { title: '西南 · 成都', value: 'west' }
]

function onSubmit(event: Event) {
  event.preventDefault()
  const ready = event as Event & {
    then?: (callback: (result: { valid: boolean }) => void) => void
  }
  ready.then?.(({ valid }) => {
    if (!valid) {
      result.value = ''
      return
    }
    const data = new FormData(event.target as HTMLFormElement)
    result.value = `region = ${JSON.stringify(data.get('region'))}`
  })
}
</script>

<template>
  <VtForm class="form" @submit="onSubmit">
    <div class="row">
      <VtFormField label="区域" description="请选择一个可用区域" required>
        <VtAutocomplete
          v-model="region"
          name="region"
          :items="items"
          item-title="title"
          item-value="value"
          :rules="[(value) => Boolean(value) || '请选择区域']"
          placeholder="搜索区域"
          aria-label="区域自动补全"
        />
      </VtFormField>
      <button type="submit" class="btn">校验并提交</button>
    </div>
    <output class="out">{{ result || '选择区域后提交；留空提交会显示字段错误' }}</output>
  </VtForm>
</template>

<style scoped>
.form {
  display: grid;
  gap: 12px;
  justify-items: start;
}
.row {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 12px;
}
.btn {
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-button-brand-text, #fff);
  background: var(--vp-c-brand-1);
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}
.out {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
}
</style>
