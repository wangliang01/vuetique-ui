<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtMenu } from '@vuetique/ui'

const profileOpen = ref(false)
</script>

<template>
  <div class="stack">
    <!-- 不传 activator / activator 插槽：完全由外部状态控制 -->
    <div class="row">
      <VtBtn variant="tonal" prepend-icon="tabler-user" @click="profileOpen = !profileOpen">
        个人资料（{{ profileOpen ? '已展开' : '已收起' }}）
      </VtBtn>
      <VtMenu
        v-model="profileOpen"
        location="bottom end"
        :width="260"
        :close-on-content-click="false"
      >
        <div class="profile">
          <p class="profile__title">王亮</p>
          <p class="profile__desc">前端开发 · 成都</p>
          <p class="profile__hint">close-on-content-click=false：点里面不会自动关闭。</p>
          <VtBtn size="small" variant="text" @click="profileOpen = false">关闭菜单</VtBtn>
        </div>
      </VtMenu>
      <span class="hint">v-model：{{ profileOpen }}</span>
    </div>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 12px;
  justify-items: start;
}
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.profile {
  padding: 12px 14px;
  font-size: 13px;
}
.profile__title {
  margin: 0 0 2px;
  font-size: 14px;
  font-weight: 600;
  color: var(--vt-color-text);
}
.profile__desc {
  margin: 0 0 8px;
  color: var(--vt-color-text-muted);
}
.profile__hint {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--vt-color-text-subtle);
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}
</style>
