<script setup lang="ts">
import { ref } from 'vue'
import { VtOtpInput } from '@vuetique/ui'

const masked = ref('')
const text = ref('')
</script>

<template>
  <div class="stack">
    <!-- 遮罩显示：输入内容以圆点呈现 -->
    <VtOtpInput v-model="masked" masked />
    <!-- 文本类型：允许字母，inputmode 变为 text -->
    <VtOtpInput v-model="text" type="text" :length="4" />
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 480px;
}
</style>
