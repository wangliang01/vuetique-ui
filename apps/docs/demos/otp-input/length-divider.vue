<script setup lang="ts">
import { ref } from 'vue'
import { VtOtpInput } from '@vuetique/ui'

const grouped = ref('')
const plain = ref('')
</script>

<template>
  <div class="stack">
    <!-- 4 位验证码，按 2 位一组用分隔符隔开 -->
    <VtOtpInput v-model="grouped" :length="4" divider="-" />
    <!-- 6 位纯数字 -->
    <VtOtpInput v-model="plain" :length="6" />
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
