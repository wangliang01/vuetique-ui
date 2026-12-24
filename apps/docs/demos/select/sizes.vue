<script setup lang="ts">
import { ref } from 'vue'
import { VtSelect } from '@vuetique/ui'

const small = ref('a')
const medium = ref('b')
const large = ref('c')

const items = [
  { title: '小号 sm', value: 'a' },
  { title: '中号 md', value: 'b' },
  { title: '大号 lg', value: 'c' }
]
</script>

<template>
  <div class="row">
    <VtSelect v-model="small" size="sm" :items="items" aria-label="小号" />
    <VtSelect v-model="medium" size="md" :items="items" aria-label="中号" />
    <VtSelect v-model="large" size="lg" :items="items" aria-label="大号" />
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
