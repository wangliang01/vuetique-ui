<script setup lang="ts">
/**
 * VtExpansionPanel —— 单个可展开面板（对齐 Vuetify 3.6.13 VExpansionPanel 常用子集 + Vuetique 默认主题 外观）。
 *
 * 覆盖模板用法：title / text 属性或 #title / #text / #actions 插槽、value、expandIcon /
 * collapseIcon、eager、elevation、disabled、readonly；`in` 占位表示非受控初始展开
 * （模板里以 `in` 作为布尔属性传给面板）。图标默认取 默认主题的 tabler-chevron-right。
 * 向 VtExpansionPanels 注册，激活时根元素输出 data-state="open"。
 */
import { computed, inject, onUnmounted, provide, useId, useSlots } from 'vue'
import {
  expansionPanelKey,
  expansionPanelsKey,
  type ExpansionPanelContext
} from './expansionPanelContext'
import VtExpansionPanelTitle from './VtExpansionPanelTitle.vue'
import VtExpansionPanelText from './VtExpansionPanelText.vue'

defineOptions({ name: 'VtExpansionPanel', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 面板值；不传时以登记顺序索引兜底（与 Vuetify 一致） */
    value?: unknown
    /** 标题文本（也可用 #title 插槽） */
    title?: string
    /** 内容文本（也可用 #text 插槽） */
    text?: string
    /** 展开图标；默认 默认主题的 tabler-chevron-right */
    expandIcon?: string
    /** 收起图标；默认 默认主题的 tabler-chevron-right */
    collapseIcon?: string
    /** 首次展开前也渲染内容（跳过懒渲染） */
    eager?: boolean
    /** 非受控初始展开占位；受控时由 v-model 决定 */
    in?: boolean
    /** 禁用本面板 */
    disabled?: boolean
    /** 只读：标题可聚焦但不切换 */
    readonly?: boolean
    /** 阴影档位 0–24；不传继承 VtExpansionPanels 的 elevation */
    elevation?: number | string
  }>(),
  {
    value: undefined,
    title: undefined,
    text: undefined,
    expandIcon: undefined,
    collapseIcon: undefined,
    eager: false,
    in: false,
    disabled: false,
    readonly: false,
    elevation: undefined
  }
)

const uid = useId().replace(/[^\w-]/g, '')
const id = uid
const slots = useSlots()
const group = inject(expansionPanelsKey, null)

const titleId = `vt-expansion-panel-title-${uid}`
const textId = `vt-expansion-panel-text-${uid}`

const hasTitle = computed(() => Boolean(slots.title || props.title))
const hasText = computed(() => Boolean(slots.text || props.text))

/** 组禁用或自身禁用都会禁用标题按钮 */
const disabled = computed(() => props.disabled || Boolean(group?.disabled.value))
const readonly = computed(() => props.readonly || Boolean(group?.readonly.value))
const isSelected = computed(() => (group ? group.isPanelSelected(id) : false))
const eager = computed(() => props.eager)
const expandIcon = computed(() => props.expandIcon ?? 'tabler-chevron-right')
const collapseIcon = computed(() => props.collapseIcon ?? 'tabler-chevron-right')

/** 面板显式 elevation 优先，否则继承组 elevation */
const resolvedElevation = computed(() => props.elevation ?? group?.elevation.value)
const elevationStyle = computed(() => {
  const value = resolvedElevation.value
  if (value == null || value === '') return undefined
  return { '--vt-expansion-panel-elevation': `var(--vt-elevation-${value})` }
})

provide(expansionPanelKey, {
  id,
  isSelected,
  disabled,
  readonly,
  eager,
  expandIcon,
  collapseIcon,
  hasText,
  titleId,
  textId,
  toggle: () => group?.togglePanel(id)
} satisfies ExpansionPanelContext)

if (group) {
  group.registerPanel(
    {
      id,
      value: () => props.value,
      disabled: computed(() => props.disabled)
    },
    props.in
  )
  onUnmounted(() => group.unregisterPanel(id))
}
</script>

<template>
  <div
    v-bind="$attrs"
    class="vt-expansion-panel"
    data-vt-part="expansion-panel"
    :data-state="isSelected ? 'open' : 'closed'"
    :data-disabled="disabled ? '' : undefined"
    :data-readonly="readonly ? '' : undefined"
    :data-eager="eager ? '' : undefined"
    :style="elevationStyle"
  >
    <VtExpansionPanelTitle v-if="hasTitle">
      <slot name="title">{{ title }}</slot>
      <template v-if="slots.actions" #actions="slotProps">
        <slot name="actions" v-bind="slotProps" />
      </template>
    </VtExpansionPanelTitle>
    <VtExpansionPanelText v-if="hasText">
      <slot name="text">{{ text }}</slot>
    </VtExpansionPanelText>
    <slot />
  </div>
</template>
