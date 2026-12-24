<script setup lang="ts">
import { ref } from 'vue'
import {
  VtIcon,
  VtList,
  VtListItem,
  VtListItemAction,
  VtListSubheader,
  VtSwitch
} from '@vuetique/ui'

const notifications = ref(true)
const selected = ref<unknown[]>(['email'])
</script>

<template>
  <VtList v-model:selected="selected" class="demo-subheader">
    <VtListSubheader title="通知方式" inset sticky />
    <VtListItem value="email" title="电子邮件" subtitle="每天汇总发送" prepend-icon="tabler-mail">
      <template #append>
        <VtListItemAction end>
          <VtSwitch v-model="notifications" aria-label="电子邮件通知" />
        </VtListItemAction>
      </template>
    </VtListItem>
    <VtListItem value="push" title="推送通知" subtitle="仅重要事项">
      <template #prepend>
        <VtIcon icon="tabler-bell" />
      </template>
      <template #append>
        <span class="demo-count">2</span>
      </template>
    </VtListItem>
    <VtListItem value="digest" title="每周摘要" prepend-icon="tabler-calendar" />
  </VtList>
</template>

<style scoped>
.demo-count {
  min-width: 24px;
  padding: 0 6px;
  color: var(--vt-color-on-primary);
  font-size: var(--vt-font-size-xs);
  line-height: 20px;
  text-align: center;
  background-color: var(--vt-color-primary);
  border-radius: var(--vt-radius-full);
}
</style>
