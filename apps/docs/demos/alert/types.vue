<script setup lang="ts">
import { VtAlert, type AlertType } from '@vuetique/ui'

const items: { type: AlertType; title: string; text: string }[] = [
  { type: 'success', title: 'Success', text: '操作已成功完成，数据已同步。' },
  { type: 'info', title: 'Info', text: '这是一条提示信息，请留意相关说明。' },
  { type: 'warning', title: 'Warning', text: '请确认邮箱可用后再继续操作。' },
  { type: 'error', title: 'Error', text: '提交失败，请检查表单后重试。' }
]
</script>

<template>
  <div class="stack">
    <VtAlert
      v-for="item in items"
      :key="item.type"
      :type="item.type"
      :title="item.title"
      :text="item.text"
    />
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 520px;
}
</style>
