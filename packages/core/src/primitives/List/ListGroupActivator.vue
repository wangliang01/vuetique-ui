<script setup lang="ts">
/**
 * ListGroupActivator —— 分组 header 的标记边界（不渲染任何 DOM）
 *
 * 只做一件事：把「这里是分组 header」告诉子树内的 ListItemRoot
 * （点击不选择、改为展开 / 收起；激活态跟随 isOpen；标题取分组 title）。
 * 皮肤层的 VtListGroup 用它包住 header 列表项。
 */
import { provide } from 'vue'
import { ListGroupActivatorKey, useListGroupContext } from './context'

defineOptions({ name: 'ListGroupActivator' })

const group = useListGroupContext()

if (group) {
  provide(ListGroupActivatorKey, { ...group, isGroupActivator: true })
}
</script>

<template>
  <slot />
</template>
