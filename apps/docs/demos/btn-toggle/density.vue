<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtBtnToggle } from '@vuetique/ui'

const standard = ref('day')
const comfortable = ref('day')
const compact = ref('day')
const options = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' }
]
</script>

<template>
  <div class="list">
    <div class="row">
      <span class="label">default</span>
      <VtBtnToggle
        v-model="standard"
        mandatory
        variant="outlined"
        color="primary"
        aria-label="默认密度"
      >
        <VtBtn v-for="item in options" :key="item.value" :value="item.value">
          {{ item.label }}
        </VtBtn>
      </VtBtnToggle>
    </div>
    <div class="row">
      <span class="label">comfortable</span>
      <VtBtnToggle
        v-model="comfortable"
        mandatory
        density="comfortable"
        variant="outlined"
        color="primary"
        aria-label="舒适密度"
      >
        <VtBtn v-for="item in options" :key="item.value" :value="item.value">
          {{ item.label }}
        </VtBtn>
      </VtBtnToggle>
    </div>
    <div class="row">
      <span class="label">compact</span>
      <VtBtnToggle
        v-model="compact"
        mandatory
        density="compact"
        variant="outlined"
        color="primary"
        aria-label="紧凑密度"
      >
        <VtBtn v-for="item in options" :key="item.value" :value="item.value">
          {{ item.label }}
        </VtBtn>
      </VtBtnToggle>
    </div>
  </div>
</template>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}
.label {
  min-width: 104px;
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
