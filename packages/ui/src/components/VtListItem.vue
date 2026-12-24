<script setup lang="ts">
/**
 * VtListItem —— 列表项（Vuetify VListItem API + Vuetique 默认主题 外观）。
 *
 * 三栏布局与 Vuetify 一致：prepend（插槽 / prependIcon / 分组子项展开图标）
 * → content（title / subtitle / 默认插槽）→ append（插槽 / appendIcon / 分组展开图标）。
 * 分组页头由 VtListGroup 的 activator 提供上下文：标题与展开图标自动补齐、
 * 点击交给分组展开而不是选中。
 *
 * to / href 存在时渲染为 <a>；有 vue-router 时走客户端导航，linkActive 传给无头层。
 */
import { computed, resolveDynamicComponent, useSlots, watchEffect } from 'vue'
import {
  ListItemRoot,
  useListContext,
  useListGroupActivatorContext,
  type ListDensity,
  type ListLines
} from '@vuetique/core'
import VtIcon from './VtIcon.vue'

defineOptions({ name: 'VtListItem', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    value?: unknown
    active?: boolean
    disabled?: boolean
    link?: boolean
    /** 普通链接 */
    href?: string
    /** vue-router 目标；存在 RouterLink 时走客户端导航 */
    to?: string | Record<string, unknown>
    nav?: boolean
    density?: ListDensity
    lines?: ListLines
    color?: string
    title?: string | number
    subtitle?: string | number
    prependIcon?: string
    appendIcon?: string
    /** 渲染的标签；链接时强制 a */
    as?: string
    role?: string
  }>(),
  {
    value: undefined,
    active: undefined,
    disabled: false,
    link: undefined,
    href: undefined,
    to: undefined,
    nav: undefined,
    density: undefined,
    lines: undefined,
    color: undefined,
    title: undefined,
    subtitle: undefined,
    prependIcon: undefined,
    appendIcon: undefined,
    as: undefined,
    role: 'listitem'
  }
)

interface RouterLinkApi {
  useLink: (props: { to: unknown }) => {
    route: { value: { href?: string; isActive?: boolean } }
    navigate?: (e?: MouseEvent) => void
  }
}

const slots = useSlots()
const list = useListContext()
const group = useListGroupActivatorContext()

const RouterLink = resolveDynamicComponent('RouterLink')
const routerLink =
  RouterLink &&
  typeof RouterLink !== 'string' &&
  typeof (RouterLink as unknown as RouterLinkApi).useLink === 'function'
    ? (RouterLink as unknown as RouterLinkApi).useLink({ to: computed(() => props.to ?? '') })
    : null

const isLink = computed(() => Boolean(props.to || props.href))
const resolvedAs = computed(() => props.as ?? (isLink.value ? 'a' : 'div'))

const linkHref = computed<string | undefined>(() => {
  if (!props.to) return props.href
  if (routerLink) return routerLink.route.value.href
  return typeof props.to === 'string' ? props.to : undefined
})

const linkActive = computed(() =>
  Boolean(routerLink && props.to && routerLink.route.value.isActive)
)

/* ---------- 分组页头：标题与展开图标由上下文补齐（对齐 Vuetify activator defaults） ---------- */

const isSubgroup = computed(() => group?.subgroup ?? false)
const resolvedTitle = computed(() => props.title ?? group?.title.value)
const groupIcon = computed(() => group?.toggleIcon.value)
const subgroupIcon = computed(() => (isSubgroup.value ? groupIcon.value : undefined))
const toggleIcon = computed(() => (isSubgroup.value ? undefined : groupIcon.value))

const hasTitle = computed(() => resolvedTitle.value != null || Boolean(slots.title))
const hasSubtitle = computed(() => props.subtitle != null || Boolean(slots.subtitle))
const hasPrepend = computed(() => Boolean(subgroupIcon.value || props.prependIcon || slots.prepend))
const hasAppend = computed(() => Boolean(toggleIcon.value || props.appendIcon || slots.append))

/** 列表里任意一项有 prepend 媒体时，分组子项统一缩进（Vuetify hasPrepend / 默认主题40px） */
watchEffect(() => {
  if (hasPrepend.value) list?.markPrepend()
})

function handleNavigate(event: MouseEvent): void {
  if (props.disabled) {
    event.preventDefault()
    return
  }
  if (routerLink && props.to) routerLink.navigate?.(event)
}
</script>

<template>
  <ListItemRoot
    v-bind="$attrs"
    :as="resolvedAs"
    :role="role"
    :value="value"
    :active="active"
    :disabled="disabled"
    :link="link"
    :href="isLink ? linkHref : undefined"
    :link-active="linkActive"
    :nav="nav"
    :density="density"
    :lines="lines"
    :color="color"
    class="vt-list-item"
    @click="handleNavigate"
  >
    <span class="vt-list-item__overlay" aria-hidden="true" />

    <span v-if="hasPrepend" class="vt-list-item__prepend">
      <VtIcon v-if="subgroupIcon" :icon="subgroupIcon" class="vt-list-item__group-icon" />
      <slot name="prepend" />
      <VtIcon v-if="prependIcon" :icon="prependIcon" />
      <span class="vt-list-item__spacer" />
    </span>

    <div class="vt-list-item__content">
      <div v-if="hasTitle" class="vt-list-item__title" data-vt-part="list-item-title">
        <slot name="title">{{ resolvedTitle }}</slot>
      </div>
      <div v-if="hasSubtitle" class="vt-list-item__subtitle" data-vt-part="list-item-subtitle">
        <slot name="subtitle">{{ subtitle }}</slot>
      </div>
      <slot />
    </div>

    <span v-if="hasAppend" class="vt-list-item__append">
      <span class="vt-list-item__spacer" />
      <slot name="append" />
      <VtIcon v-if="appendIcon" :icon="appendIcon" />
      <VtIcon v-if="toggleIcon" :icon="toggleIcon" class="vt-list-item__group-icon" />
    </span>
  </ListItemRoot>
</template>
