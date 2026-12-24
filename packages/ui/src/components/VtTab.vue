<script setup lang="ts">
/**
 * VtTab —— 标签页单项（对齐 Vuetify 3.6.13 VTab 常用子集）。
 *
 * 通过 TabsContext 向 VtTabs 注册（useGroupItem），渲染为 button（或带 to/href 的 a）：
 *   - role="tab"、aria-selected、aria-controls（关联同值的 VtWindowItem 面板）、
 *     aria-disabled、roving tabindex（选中项 0，无选中时首个可用项 0，其余 -1）
 *   - 激活态 data-state="active"，指示条 data-vt-part="tabs-slider"
 *   - text / 默认插槽、icon / prependIcon（VtIcon 离线图标）
 *   - to / href：存在 vue-router RouterLink 时走客户端导航，否则按普通链接渲染
 *
 * 样式见 styles/tabs.css。
 */
import { computed, resolveDynamicComponent, useAttrs, useSlots } from 'vue'
import { useGroupItem } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { TabsKey, useTabsContext, valueKey } from './tabsContext'

defineOptions({ name: 'VtTab', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 标签值，与 VtTabs 的 v-model 以及 VtWindowItem 的 value 对应；不传时按索引 */
    value?: string | number
    /** 标签文本（默认插槽优先） */
    text?: string
    /** 图标（无默认插槽/文本时作为内容图标，与 prependIcon 同义前置渲染） */
    icon?: string
    /** 前置图标 */
    prependIcon?: string
    /** 禁用：不可点击、不可聚焦、键盘移动跳过 */
    disabled?: boolean
    /** vue-router 目标；存在 RouterLink 时渲染为 <a> 并客户端导航 */
    to?: string | Record<string, unknown>
    /** 原生链接地址 */
    href?: string
    /** 选中时附加的类名（皮肤自身用 data-state="active" 表达激活态） */
    selectedClass?: string
  }>(),
  {
    value: undefined,
    text: undefined,
    icon: undefined,
    prependIcon: undefined,
    disabled: false,
    to: undefined,
    href: undefined,
    selectedClass: undefined
  }
)

interface RouterLinkApi {
  useLink: (props: { to: unknown }) => {
    route: { value: { href?: string } }
    navigate?: (e?: MouseEvent) => void
  }
}

const RouterLink = resolveDynamicComponent('RouterLink')
const routerLink =
  RouterLink &&
  typeof RouterLink !== 'string' &&
  typeof (RouterLink as unknown as RouterLinkApi).useLink === 'function'
    ? (RouterLink as unknown as RouterLinkApi).useLink({ to: computed(() => props.to ?? '') })
    : null

const attrs = useAttrs()
const slots = useSlots()
const tabs = useTabsContext()
const {
  id,
  isSelected,
  disabled: isDisabled,
  selectedClass,
  value,
  select
} = useGroupItem(props, TabsKey, true)

const isLink = computed(() => Boolean(props.to || props.href))

const linkHref = computed<string | undefined>(() => {
  if (!props.to) return props.href
  if (routerLink) return routerLink.route.value.href
  return typeof props.to === 'string' ? props.to : undefined
})

const tabId = computed(() => {
  const explicit = attrs.id
  return typeof explicit === 'string' && explicit ? explicit : id
})

/** 关联同值的 VtWindowItem 面板（若存在） */
const panelId = computed(() => tabs.panels.get(valueKey(value.value)))

const ariaControls = computed(() => {
  const explicit = attrs['aria-controls']
  if (typeof explicit === 'string' && explicit) return explicit
  return panelId.value
})

const isFirstEnabled = computed(() => {
  const first = tabs.items.value.find((item) => !item.getDisabled())
  return first?.id === id
})

/** roving tabindex：选中项 0；无选中时首个可用项 0；其余 -1 */
const tabIndex = computed(() => {
  if (isDisabled.value) return -1
  if (isSelected.value) return 0
  if (tabs.selectedIds.value.length === 0 && isFirstEnabled.value) return 0
  return -1
})

const resolvedIcon = computed(() => props.prependIcon || props.icon || '')

const hasContent = computed(() => Boolean(slots.default || props.text))

function onClick(event: MouseEvent) {
  if (isDisabled.value) {
    event.preventDefault()
    return
  }
  select(true)
  if (routerLink && props.to) routerLink.navigate?.(event)
}
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    v-bind="$attrs"
    :id="tabId"
    :type="isLink ? undefined : 'button'"
    :href="isLink ? linkHref : undefined"
    :class="selectedClass"
    class="vt-tab"
    role="tab"
    data-vt-part="tab"
    :data-vt-tab-id="id"
    :data-state="isSelected ? 'active' : undefined"
    :data-disabled="isDisabled ? '' : undefined"
    :aria-selected="isSelected ? 'true' : 'false'"
    :aria-controls="ariaControls"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :disabled="!isLink && isDisabled ? true : undefined"
    :tabindex="tabIndex"
    @click="onClick"
  >
    <span v-if="resolvedIcon" class="vt-tab__icon" data-vt-part="tab-icon">
      <VtIcon :icon="resolvedIcon" />
    </span>
    <span v-if="hasContent" class="vt-tab__content" data-vt-part="tab-content">
      <slot>{{ text }}</slot>
    </span>
    <span class="vt-tab__slider" data-vt-part="tabs-slider" aria-hidden="true" />
  </component>
</template>
