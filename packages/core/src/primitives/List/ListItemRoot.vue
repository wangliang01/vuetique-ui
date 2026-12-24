<script setup lang="ts">
/**
 * ListItemRoot —— 无头列表项（0 行视觉 CSS）
 *
 * 职责：激活态（active prop / 分组展开 / 当前路由 / 选中项）、可点击判定、
 * Enter / Space 触发选择、分组 header 的点击与键盘展开、role="listitem" 与 tabindex，
 * 并输出 data-vt-part / data-active / data-selected / data-link / data-density 等钩子。
 * prepend / content / append 三栏布局与颜色由皮肤层完成。
 */
import { computed } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import {
  useListContext,
  useListGroupActivatorContext,
  type ListDensity,
  type ListLines
} from './context'

defineOptions({ name: 'ListItemRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 选项值：用于选中匹配与分组标识 */
    value?: unknown
    /** 强制激活 / 强制不激活；不传时由分组展开、当前路由、选中项决定 */
    active?: boolean
    disabled?: boolean
    /** 强制可点击（true）或强制不可点击（false）；不传时按 value / href 判断 */
    link?: boolean
    /** 链接地址（传 to 时由皮肤层解析成 href） */
    href?: string
    /** 当前路由是否匹配（皮肤层从 RouterLink 的 isActive 传入） */
    linkActive?: boolean
    /** 覆盖列表的 nav 配置 */
    nav?: boolean
    /** 覆盖列表的 density */
    density?: ListDensity
    /** 覆盖列表的 lines */
    lines?: ListLines
    /** 覆盖列表的激活色 */
    color?: string
    /** 渲染的标签，默认 div（链接由皮肤层传 a） */
    as?: string
    /** 列表项角色，默认 listitem */
    role?: string
  }>(),
  {
    // 显式 undefined：避免 Boolean prop 把未传值转成 false，分不清「没传（继承）」与「显式 false」
    active: undefined,
    disabled: false,
    link: undefined,
    href: undefined,
    linkActive: false,
    nav: undefined,
    density: undefined,
    lines: undefined,
    color: undefined,
    as: 'div',
    role: 'listitem'
  }
)

const list = useListContext()
const activator = useListGroupActivatorContext()

const resolvedDensity = computed(() => props.density ?? list?.density.value ?? 'default')
const resolvedLines = computed(() => props.lines ?? list?.lines.value ?? 'one')
const resolvedNav = computed(() => props.nav ?? list?.nav.value ?? false)
const resolvedColor = computed(() => props.color ?? list?.color.value)

const isDisabled = computed(() => props.disabled || (list?.disabled.value ?? false))

/** 选项值：自身 value 优先，分组 activator 回退到分组 value（与 Vuetify activator defaults 一致） */
const itemValue = computed(() => (props.value !== undefined ? props.value : activator?.value.value))

const isClickable = computed(() => {
  if (isDisabled.value) return false
  if (props.link === false) return false
  if (activator) return true
  if (props.link || props.href || props.linkActive) return true
  return itemValue.value !== undefined && itemValue.value !== null
})

const isSelected = computed(() => {
  const value = itemValue.value
  if (value === undefined || value === null) return false
  return list?.selected.value.some((item) => item === value) ?? false
})

const isActive = computed(() => {
  if (props.active === false) return false
  if (props.active === true) return true
  if (activator) return activator.isOpen.value
  if (props.linkActive) return true
  return isSelected.value
})

/** Vuetify：list 内的项 tabindex=-2（由列表方向键导航），独立项为 0 */
const tabindex = computed(() => {
  if (!isClickable.value) return undefined
  return list ? -2 : 0
})

const isNativeLink = computed(() => props.as === 'a' && Boolean(props.href))

function select(next: boolean): void {
  const value = itemValue.value
  if (isDisabled.value || !list || value === undefined || value === null) return
  list.select(value, next)
}

function handleClick(event?: MouseEvent): void {
  if (isDisabled.value) return
  // 分组 activator 的展开 / 收起由 activatorProps.onClick 负责，这里不参与选择
  if (activator) return
  if (!isClickable.value) return
  // 项内部的可交互控件（按钮 / 输入框 / 链接）自己处理点击，不冒泡成整行选择
  const target = event?.target
  if (
    target instanceof HTMLElement &&
    target !== event?.currentTarget &&
    target.closest('button, a, input, select, textarea, [role="button"]')
  ) {
    return
  }
  select(!isSelected.value)
}

function handleKeydown(event: KeyboardEvent): void {
  if (!isClickable.value) return
  // 原生链接的 Enter 由浏览器触发 click；不重复处理（与 Vuetify 一致）
  if (isNativeLink.value) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  if (activator) {
    activator.toggle(event)
    return
  }
  handleClick()
}
</script>

<template>
  <Primitive
    v-bind="$attrs"
    :as="as"
    :href="href"
    :role="role"
    data-vt-part="list-item"
    :data-density="resolvedDensity"
    :data-lines="resolvedLines === false ? undefined : resolvedLines"
    :data-nav="resolvedNav ? '' : undefined"
    :data-color="resolvedColor"
    :data-active="isActive ? '' : undefined"
    :data-selected="isSelected ? '' : undefined"
    :data-link="isClickable ? '' : undefined"
    :data-disabled="isDisabled ? '' : undefined"
    :data-group-header="activator ? '' : undefined"
    :aria-disabled="isDisabled || undefined"
    :aria-current="isActive ? 'true' : undefined"
    :tabindex="tabindex"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <slot :is-active="isActive" :is-selected="isSelected" :select="select" />
  </Primitive>
</template>
