<script setup lang="ts">
/**
 * VtList —— 列表（Vuetify VList API + Vuetique 默认主题 外观）。
 *
 * 无头行为在 ListRoot（选中 / 展开、键盘焦点导航、role="list"），这里只做：
 *   - 默认主题默认值：density=compact、color=primary、默认展开 / 收起图标
 *   - tag → as（nav / menu 等语义标签）
 *   - v-model:selected / v-model:opened 透传
 * 列表项用 VtListItem，分组用 VtListGroup，子标题用 VtListSubheader。
 */
import { ref } from 'vue'
import { ListRoot, type ListDensity, type ListLines } from '@vuetique/core'
import { defaultIcons } from '../icons'

defineOptions({ name: 'VtList', inheritAttrs: false })

withDefaults(
  defineProps<{
    /** 密度：default / comfortable / compact（默认主题默认 compact） */
    density?: ListDensity
    /** 导航样式：左右内边距收窄、列表项圆角与悬停叠层 */
    nav?: boolean
    /** 列表项行数：one / two / three；false 不限制 */
    lines?: ListLines
    /** 激活色（语义色名），默认主题默认 primary */
    color?: string
    disabled?: boolean
    /** 受控选中项（v-model:selected） */
    selected?: unknown[]
    defaultSelected?: unknown[]
    mandatory?: boolean
    /** 受控展开分组（v-model:opened） */
    opened?: unknown[]
    defaultOpened?: unknown[]
    expandIcon?: string
    collapseIcon?: string
    /** 渲染的标签，默认 div（导航列表用 nav） */
    tag?: string
    role?: string
  }>(),
  {
    density: 'compact',
    nav: false,
    lines: 'one',
    color: 'primary',
    disabled: false,
    selected: undefined,
    defaultSelected: () => [],
    mandatory: false,
    opened: undefined,
    defaultOpened: () => [],
    expandIcon: undefined,
    collapseIcon: undefined,
    tag: 'div',
    role: 'list'
  }
)

const emit = defineEmits<{
  'update:selected': [value: unknown[]]
  'update:opened': [value: unknown[]]
}>()

/** 转发 ListRoot 的 roving focus；Vuetify VList 的 ref.focus('next' | 'prev' | ...) 用法 */
const listRoot = ref<{ focus: (location?: 'next' | 'prev' | 'first' | 'last') => void } | null>(
  null
)
defineExpose({
  focus: (location?: 'next' | 'prev' | 'first' | 'last') => listRoot.value?.focus(location)
})
</script>

<template>
  <ListRoot
    ref="listRoot"
    v-bind="$attrs"
    :as="tag"
    :role="role"
    :density="density"
    :nav="nav"
    :lines="lines"
    :color="color"
    :disabled="disabled"
    :selected="selected"
    :default-selected="defaultSelected"
    :mandatory="mandatory"
    :opened="opened"
    :default-opened="defaultOpened"
    :expand-icon="expandIcon ?? defaultIcons.expand"
    :collapse-icon="collapseIcon ?? defaultIcons.collapse"
    class="vt-list"
    @update:selected="emit('update:selected', $event)"
    @update:opened="emit('update:opened', $event)"
  >
    <slot />
  </ListRoot>
</template>
