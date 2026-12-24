<script setup lang="ts">
/**
 * VtListGroup —— 可展开的列表分组（对齐 Vuetify VListGroup）。
 *
 * 结构：分组页头（默认用 VtListItem 渲染 title / 展开图标）+ .vt-list-group__items 容器。
 * 页头点击与 Enter / Space 由无头层负责展开 / 收起；aria-expanded / aria-controls 由
 * core ListGroup 生成并落到页头元素上。自定义 activator 用 #activator="{ props, isOpen }"，
 * 把 props 绑到 VtListItem 即可（会自动补 title 与展开图标）。
 */
import { ListGroup, ListGroupActivator } from '@vuetique/core'
import VtListItem from './VtListItem.vue'

defineOptions({ name: 'VtListGroup', inheritAttrs: false })

withDefaults(
  defineProps<{
    /** 分组标识：与 VtList 的 v-model:opened 数组对应 */
    value?: unknown
    title?: string | number
    /** 展开图标；不传时继承 VtList 的 expandIcon（默认主题默认 chevron-down） */
    expandIcon?: string
    /** 收起图标；不传时继承 VtList 的 collapseIcon（默认主题默认 chevron-up） */
    collapseIcon?: string
    /** 子项不递增缩进 */
    fluid?: boolean
    /** 子分组：展开图标放在 prepend */
    subgroup?: boolean
    /** 渲染的标签，默认 div */
    tag?: string
  }>(),
  {
    value: undefined,
    title: undefined,
    expandIcon: undefined,
    collapseIcon: undefined,
    fluid: false,
    subgroup: false,
    tag: 'div'
  }
)
</script>

<template>
  <ListGroup
    v-bind="$attrs"
    :as="tag"
    :value="value"
    :title="title"
    :expand-icon="expandIcon"
    :collapse-icon="collapseIcon"
    :fluid="fluid"
    :subgroup="subgroup"
    class="vt-list-group"
    role="presentation"
  >
    <template #activator="{ props: activatorProps, isOpen: isOpenState, toggleIcon }">
      <ListGroupActivator>
        <slot
          name="activator"
          :props="activatorProps"
          :isOpen="isOpenState"
          :toggleIcon="toggleIcon"
          :title="title"
        >
          <VtListItem v-bind="activatorProps" />
        </slot>
      </ListGroupActivator>
    </template>

    <template #default="{ itemsId, isOpen: isOpenState }">
      <div v-show="isOpenState" :id="itemsId" class="vt-list-group__items">
        <slot />
      </div>
    </template>
  </ListGroup>
</template>
