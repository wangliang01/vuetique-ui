<script setup lang="ts">
/**
 * VtExpansionPanelTitle —— 可点击的面板标题（对齐 Vuetify 3.6.13 VExpansionPanelTitle
 * 常用子集 + Vuetique 默认主题 外观）。
 *
 * 渲染原生 <button>，输出 aria-expanded / aria-controls 与 data-vt-part="expansion-panel-title"；
 * 点击与 Enter / Space 切换展开状态；#actions 插槽替换默认图标；disableIconRotate 关闭
 * 激活时的 90° 图标旋转（默认主题的 no-icon-rotate 语义）。
 */
import { computed, inject } from 'vue'
import { expansionPanelsKey, useExpansionPanelContext } from './expansionPanelContext'
import VtIcon from './VtIcon.vue'

defineOptions({ name: 'VtExpansionPanelTitle', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 禁止激活时旋转展开图标（对应 管理后台模板 no-icon-rotate） */
    disableIconRotate?: boolean
    /** 展开图标；不传继承面板的 expandIcon */
    expandIcon?: string
    /** 收起图标；不传继承面板的 collapseIcon */
    collapseIcon?: string
    /** 只读：可聚焦但不能切换 */
    readonly?: boolean
    /** 隐藏默认展开图标 / #actions 插槽 */
    hideActions?: boolean
  }>(),
  {
    disableIconRotate: false,
    expandIcon: undefined,
    collapseIcon: undefined,
    readonly: false,
    hideActions: false
  }
)

const panel = useExpansionPanelContext()
const group = inject(expansionPanelsKey, null)

const isDisabled = computed(() => panel.disabled.value)
const isReadonly = computed(() => props.readonly || panel.readonly.value)
const resolvedExpandIcon = computed(() => props.expandIcon ?? panel.expandIcon.value)
const resolvedCollapseIcon = computed(() => props.collapseIcon ?? panel.collapseIcon.value)
const currentIcon = computed(() =>
  panel.isSelected.value ? resolvedCollapseIcon.value : resolvedExpandIcon.value
)
const slotProps = computed(() => ({
  expandIcon: resolvedExpandIcon.value,
  collapseIcon: resolvedCollapseIcon.value,
  expanded: panel.isSelected.value,
  disabled: isDisabled.value,
  readonly: isReadonly.value
}))

function toggle(): void {
  if (isDisabled.value || isReadonly.value) return
  panel.toggle()
}

function onClick(): void {
  toggle()
}

function onKeydown(event: KeyboardEvent): void {
  const key = event.key
  if (key === 'Enter' || key === ' ') {
    // 自管切换，避免原生 button 再派发一次 click
    event.preventDefault()
    if (!event.repeat) toggle()
    return
  }
  if (!group?.focusable.value) return
  if (key === 'ArrowDown') {
    event.preventDefault()
    group.focusSibling(panel.id, 'next')
  } else if (key === 'ArrowUp') {
    event.preventDefault()
    group.focusSibling(panel.id, 'prev')
  } else if (key === 'Home') {
    event.preventDefault()
    group.focusSibling(panel.id, 'first')
  } else if (key === 'End') {
    event.preventDefault()
    group.focusSibling(panel.id, 'last')
  }
}
</script>

<template>
  <button
    v-bind="$attrs"
    type="button"
    class="vt-expansion-panel-title"
    data-vt-part="expansion-panel-title"
    :data-panel-id="panel.id"
    :data-state="panel.isSelected.value ? 'open' : 'closed'"
    :data-disable-icon-rotate="disableIconRotate ? '' : undefined"
    :data-readonly="isReadonly ? '' : undefined"
    :id="panel.titleId"
    :disabled="isDisabled"
    :tabindex="isDisabled ? -1 : undefined"
    :aria-expanded="panel.isSelected.value"
    :aria-controls="panel.textId"
    @click="onClick"
    @keydown="onKeydown"
  >
    <slot />
    <span class="vt-expansion-panel-title__overlay" data-vt-part="expansion-panel-title-overlay" />
    <span
      v-if="!hideActions"
      class="vt-expansion-panel-title__icon"
      data-vt-part="expansion-panel-title-icon"
    >
      <slot name="actions" v-bind="slotProps">
        <VtIcon :icon="currentIcon" size="1.25rem" />
      </slot>
    </span>
  </button>
</template>
