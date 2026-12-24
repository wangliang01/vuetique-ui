<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtCard, VtCardActions, VtCardText, VtOverlay } from '@vuetique/ui'

const open = ref(false)
const persistentOpen = ref(false)
</script>

<template>
  <div class="row">
    <VtBtn @click="open = true">打开浮层</VtBtn>
    <VtBtn variant="tonal" @click="persistentOpen = true">打开持久浮层</VtBtn>

    <VtOverlay v-model="open">
      <VtCard style="width: 340px; max-width: calc(100vw - 32px)">
        <VtCardText>点击遮罩或按 Esc 关闭浮层；内容默认在视口内居中。</VtCardText>
        <VtCardActions>
          <VtBtn variant="text" @click="open = false">关闭</VtBtn>
        </VtCardActions>
      </VtCard>
    </VtOverlay>

    <VtOverlay v-model="persistentOpen" persistent color="primary" :opacity="0.4">
      <VtCard style="width: 340px; max-width: calc(100vw - 32px)">
        <VtCardText>
          persistent：点击遮罩与 Esc 都不会关闭；color 与 opacity 可调整遮罩颜色和透明度。
        </VtCardText>
        <VtCardActions>
          <VtBtn variant="text" @click="persistentOpen = false">我知道了</VtBtn>
        </VtCardActions>
      </VtCard>
    </VtOverlay>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
