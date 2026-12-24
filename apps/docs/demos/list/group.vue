<script setup lang="ts">
import { ref } from 'vue'
import { VtList, VtListGroup, VtListItem } from '@vuetique/ui'

const opened = ref<unknown[]>(['users'])
</script>

<template>
  <VtList v-model:opened="opened" nav class="demo-group">
    <VtListGroup value="users" title="用户管理">
      <VtListItem value="all-users" title="全部用户" />
      <VtListItem value="roles" title="角色权限" />
    </VtListGroup>
    <VtListGroup value="settings" title="系统设置">
      <VtListGroup value="logs" title="日志" subgroup>
        <VtListItem value="audit" title="审计日志" />
        <VtListItem value="activity" title="登录活动" />
      </VtListGroup>
      <VtListItem value="backup" title="备份" />
    </VtListGroup>
  </VtList>
</template>
