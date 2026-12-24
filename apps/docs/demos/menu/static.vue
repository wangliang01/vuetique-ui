<script setup lang="ts">
import { VtBtn, VtCard, VtCardText, VtMenu } from '@vuetique/ui'

const columns = [
  {
    title: '基础组件',
    links: ['按钮 Button', '输入框 Input', '卡片 Card']
  },
  {
    title: '浮层交互',
    links: ['菜单 Menu', '选择器 Select', '提示 Tooltip']
  }
]
</script>

<template>
  <VtMenu
    location="bottom center"
    offset="16"
    location-strategy="static"
    content-class="demo-mega-menu"
    :close-on-content-click="false"
  >
    <template #activator="{ props }">
      <VtBtn v-bind="props" variant="outlined" append-icon="tabler-chevron-down">
        产品导航（static 定位）
      </VtBtn>
    </template>
    <VtCard>
      <VtCardText>
        <div class="mega-grid">
          <div v-for="column in columns" :key="column.title">
            <p class="mega-title">{{ column.title }}</p>
            <ul class="mega-links">
              <li v-for="link in column.links" :key="link">
                <button type="button" class="mega-link">{{ link }}</button>
              </li>
            </ul>
          </div>
        </div>
      </VtCardText>
    </VtCard>
  </VtMenu>
</template>

<style scoped>
.mega-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  min-width: 360px;
}
.mega-title {
  margin: 0 0 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vt-color-text-subtle);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.mega-links {
  padding: 0;
  margin: 0;
  list-style: none;
}
.mega-link {
  padding: 4px 0;
  font-size: 13px;
  color: var(--vt-color-text);
  background: none;
  border: 0;
  cursor: pointer;
}
.mega-link:hover {
  color: var(--vt-color-primary);
}
</style>

<style>
/* location-strategy="static"：内核不写内联定位，位置完全由 content-class 的 CSS 决定 */
.demo-mega-menu {
  position: fixed;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  width: min(460px, calc(100vw - 32px));
}
</style>
