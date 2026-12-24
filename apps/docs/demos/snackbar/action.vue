<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtSnackbar } from '@vuetique/ui'

const open = ref(false)
</script>

<template>
  <div class="row">
    <VtSnackbar v-model="open" timeout="-1" color="error">
      上传失败，请稍后重试。

      <template #actions="{ close }">
        <VtBtn variant="text" @click="close">关闭</VtBtn>
      </template>
    </VtSnackbar>

    <VtBtn @click="open = true">显示错误提示</VtBtn>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
