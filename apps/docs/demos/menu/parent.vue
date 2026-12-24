<script setup lang="ts">
import { ref } from 'vue'
import { VtBtn, VtIcon, VtMenu } from '@vuetique/ui'

const unread = ref(3)
const notifications = [
  { icon: 'tabler-bell', title: '新订单 #1024', desc: '5 分钟前' },
  { icon: 'tabler-message', title: '客户留言', desc: '1 小时前' },
  { icon: 'tabler-user', title: '新成员加入', desc: '昨天' }
]
</script>

<template>
  <div class="row">
    <!-- activator="parent"：VtMenu 放在 VtBtn 内部，自动爬到 button 上 -->
    <VtBtn variant="tonal" icon="tabler-bell" aria-label="通知">
      <VtMenu activator="parent" location="bottom end" :width="320" offset="8px">
        <div class="notify">
          <div class="notify__head">
            <span class="notify__title">通知（{{ unread }} 条未读）</span>
            <button type="button" class="notify__action" @click="unread = 0">全部已读</button>
          </div>
          <ul class="notify__list">
            <li v-for="item in notifications" :key="item.title" class="notify__item">
              <VtIcon :icon="item.icon" size="18" />
              <span>
                <strong>{{ item.title }}</strong>
                <small>{{ item.desc }}</small>
              </span>
            </li>
          </ul>
        </div>
      </VtMenu>
    </VtBtn>

    <span class="hint"
      >VtMenu 放在 VtBtn 默认插槽里，activator="parent" 会跳过 data-no-activator 的内容 span。</span
    >
  </div>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.notify {
  font-size: 13px;
}
.notify__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid var(--vt-color-border);
}
.notify__title {
  font-weight: 600;
  color: var(--vt-color-text);
}
.notify__action {
  padding: 0;
  font-size: 12px;
  color: var(--vt-color-primary);
  background: none;
  border: 0;
  cursor: pointer;
}
.notify__list {
  padding: 4px;
  margin: 0;
  list-style: none;
}
.notify__item {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 8px;
  color: var(--vt-color-text);
  border-radius: var(--vt-radius-sm);
}
.notify__item:hover {
  background: var(--vt-color-highlight);
}
.notify__item small {
  display: block;
  color: var(--vt-color-text-subtle);
}
.hint {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
</style>
