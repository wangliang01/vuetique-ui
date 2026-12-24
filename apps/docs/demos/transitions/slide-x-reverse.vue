<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtSlideXReverseTransition } from '@vuetique/ui'

const editing = ref(false)
</script>

<template>
  <div class="wrap">
    <VtBtn size="small" @click="editing = !editing">{{ editing ? '保存' : '编辑' }}</VtBtn>

    <div class="field">
      <span class="label">状态</span>
      <VtSlideXReverseTransition mode="out-in">
        <span
          :key="editing ? 'editing' : 'readonly'"
          class="badge"
          :class="editing ? 'is-editing' : 'is-readonly'"
        >
          {{ editing ? '可编辑' : '只读' }}
        </span>
      </VtSlideXReverseTransition>
    </div>
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 420px;
}
.field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border: 1px solid var(--vt-color-border);
  border-radius: var(--vt-radius-md);
  background: var(--vt-color-surface);
}
.label {
  font-size: var(--vt-typography-body-2-size);
  color: var(--vt-color-text-muted);
}
.badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: var(--vt-radius-full);
  font-size: var(--vt-font-size-sm);
  font-weight: var(--vt-font-weight-medium);
}
.badge.is-readonly {
  background: var(--vt-color-info-soft);
  color: var(--vt-color-info);
}
.badge.is-editing {
  background: var(--vt-color-success-soft);
  color: var(--vt-color-success);
}
</style>
