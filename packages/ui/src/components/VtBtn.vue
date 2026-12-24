<script setup lang="ts">
/**
 * VtBtn —— 默认皮肤按钮（Vuetify VBtn API + Vuetique 默认主题 外观）。
 *
 * 无头行为在 ButtonRoot（type / disabled / loading / aria-*），这里只做 Vuetify 词汇到
 * data-* 钩子的映射，样式全在 button.css：
 *   variant  elevated / flat / tonal / outlined / text / plain
 *   color    语义色（primary / secondary / success / info / warning / danger / error /
 *            default / medium-emphasis / surface）+ 任意 CSS 颜色（如 "#3B5998"）
 *   size     五档预设或数字（px）；density default / comfortable / compact
 *   icon / prepend-icon / append-icon（Iconify 字符串）
 *   to / href 渲染为 <a>，存在 vue-router 的 RouterLink 时走客户端导航
 *   value / active / flat / baseColor 配合 VtBtnToggle（组内按钮自动注册到分组）
 */
import { computed, inject, resolveDynamicComponent } from 'vue'
import { BtnToggleKey, ButtonRoot, useGroupItem } from '@vuetique/core'
import BtnIcon from './BtnIcon.vue'
import { getForeground } from '../utils/color'
import { BtnToggleDefaultsKey } from './btnToggleContext'

defineOptions({ name: 'VtBtn', inheritAttrs: false })

type BtnVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'
type BtnDensity = 'default' | 'comfortable' | 'compact'
type BtnSize = 'x-small' | 'small' | 'default' | 'large' | 'x-large'

const props = withDefaults(
  defineProps<{
    variant?: BtnVariant
    /** Vuetify 语义色；也接受任意 CSS 颜色（如 "#3B5998"） */
    color?: string
    size?: BtnSize | number | string
    density?: BtnDensity
    /** true：圆形图标按钮；字符串：渲染该 Iconify 图标并进入图标按钮模式 */
    icon?: boolean | string
    prependIcon?: string
    appendIcon?: string
    block?: boolean
    /** vue-router 目标；存在 RouterLink 时渲染 <a> 并走客户端导航 */
    to?: string | Record<string, unknown>
    /** 普通外链；与 to 同时存在时以 to 为准 */
    href?: string
    loading?: boolean
    disabled?: boolean
    type?: 'button' | 'submit' | 'reset'
    /** 组内值（VtBtnToggle）；未传时以索引兜底 */
    value?: unknown
    /** 手动指定激活态（对应对齐 Vuetify VBtn active）；不传时由分组选中态决定 */
    active?: boolean
    /** 未选中（或选中但未传 color）时的颜色（Vuetify baseColor） */
    baseColor?: string
    /** 去掉阴影（Vuetify VBtn flat）；VtBtnToggle 内的按钮默认启用 */
    flat?: boolean
    /** 按钮文本内容；未提供插槽时使用（对齐 Vuetify VBtn text） */
    text?: string | number
    /** 显式圆角（Vuetify VBtn rounded + 默认主题覆写：true 为 36px，图标按钮为 6px，字符串为自定义半径） */
    rounded?: boolean | string | number
    /** Vuetify useDimension：尺寸类 props，数字/数字字符串按 px 处理 */
    height?: string | number
    width?: string | number
    minHeight?: string | number
    maxHeight?: string | number
    minWidth?: string | number
    maxWidth?: string | number
  }>(),
  {
    variant: undefined,
    color: undefined,
    size: 'default',
    density: undefined,
    icon: false,
    prependIcon: undefined,
    appendIcon: undefined,
    block: false,
    to: undefined,
    href: undefined,
    loading: false,
    disabled: false,
    type: 'button',
    value: undefined,
    active: undefined,
    baseColor: undefined,
    flat: false,
    text: undefined,
    rounded: undefined,
    height: undefined,
    width: undefined,
    minHeight: undefined,
    maxHeight: undefined,
    minWidth: undefined,
    maxWidth: undefined
  }
)

interface RouterLinkApi {
  useLink: (props: { to: unknown }) => {
    route: { value: { href?: string } }
    navigate?: (e?: MouseEvent) => void
  }
}

const PREDEFINED_SIZES = new Set<string>(['x-small', 'small', 'default', 'large', 'x-large'])
const KNOWN_COLORS = new Set([
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error',
  'default',
  'surface',
  'medium-emphasis'
])

const RouterLink = resolveDynamicComponent('RouterLink')
const routerLink =
  RouterLink &&
  typeof RouterLink !== 'string' &&
  typeof (RouterLink as unknown as RouterLinkApi).useLink === 'function'
    ? (RouterLink as unknown as RouterLinkApi).useLink({ to: computed(() => props.to ?? '') })
    : null

const isLink = computed(() => Boolean(props.to || props.href))

const linkHref = computed<string | undefined>(() => {
  if (!props.to) return props.href
  if (routerLink) return routerLink.route.value.href
  return typeof props.to === 'string' ? props.to : undefined
})

/** 数字 / 带单位字符串按 Vuetify 的 useSize 语义转成元素尺寸 */
const customSize = computed(() => {
  if (PREDEFINED_SIZES.has(String(props.size))) return undefined
  if (typeof props.size === 'number') return `${props.size}px`
  const value = props.size.trim()
  if (!value) return undefined
  return Number.isNaN(Number(value)) ? value : `${Number(value)}px`
})

const sizeStyle = computed(() =>
  customSize.value ? { width: customSize.value, height: customSize.value } : undefined
)

const toUnit = (value?: string | number) => {
  if (value === undefined || value === null || value === '') return undefined
  const text = String(value).trim()
  return Number.isNaN(Number(text)) ? text : `${Number(text)}px`
}

const dimensionStyle = computed(() => {
  // 只输出显式传入的维度：undefined 键会让 Vue 在合并 style 数组时移除先前的同名字段
  // （Vuetify useDimension 同样只在传值时输出）
  const style: Record<string, string> = {}
  const dimensions = {
    height: props.height,
    width: props.width,
    minHeight: props.minHeight,
    maxHeight: props.maxHeight,
    minWidth: props.minWidth,
    maxWidth: props.maxWidth
  }
  for (const [key, value] of Object.entries(dimensions)) {
    const unit = toUnit(value)
    if (unit) style[key] = unit
  }
  return style
})

/** 独立按钮默认 elevated / primary；组内按钮继承 VtBtnToggle 的默认值 */
const groupItem = useGroupItem(props, BtnToggleKey, false)
const groupDefaults = inject(BtnToggleDefaultsKey, null)

const variant = computed<BtnVariant>(
  () => props.variant ?? groupDefaults?.variant.value ?? 'elevated'
)
const density = computed<BtnDensity>(
  () => props.density ?? groupDefaults?.density.value ?? 'default'
)
const isActive = computed(() => {
  if (props.active !== undefined) return props.active
  return groupItem ? groupItem.isSelected.value : false
})
const isDisabled = computed(() => props.disabled || Boolean(groupItem?.disabled.value))
const isFlat = computed(() => props.flat || Boolean(groupDefaults?.flat.value))

/** 选中态用 color（或组 color），未选中只显示 baseColor（对应对齐 Vuetify showColor） */
const resolvedColor = computed<string | undefined>(() => {
  if (!groupItem) return props.color === undefined ? 'primary' : (props.color ?? undefined)
  const selectedColor = props.color ?? groupDefaults?.color.value
  const base = props.baseColor ?? groupDefaults?.baseColor.value
  return groupItem.isSelected.value ? (selectedColor ?? base) : base
})

/** 空串 / null 归一为 default，避免无样式的 data-color="" 回落到 primary */
const normalizedColor = computed(() => {
  const color = typeof resolvedColor.value === 'string' ? resolvedColor.value.trim() : ''
  return color || 'default'
})

const selectedClass = computed(() => groupItem?.selectedClass.value)

/** 对应 Vuetify VBtn 的 value 属性：对象 JSON 序列化，Symbol 不输出 */
const valueAttr = computed<string | number | undefined>(() => {
  const value = props.value
  if (value === undefined || value === null || typeof value === 'symbol') return undefined
  if (Object(value) === value) return JSON.stringify(value)
  return value as string | number
})

const ariaPressed = computed<boolean | undefined>(() => {
  if (groupItem || props.active !== undefined) return isActive.value
  return undefined
})

/** 非语义色按 CSS 颜色处理，交给局部令牌，保持组件 CSS 不出现具体色值 */
const customColorStyle = computed(() => {
  const color = normalizedColor.value
  if (KNOWN_COLORS.has(color)) return undefined
  const darkened = `color-mix(in srgb, ${color} 88%, #000)`
  return {
    '--vt-btn-color': color,
    '--vt-btn-color-hover': darkened,
    '--vt-btn-color-active': darkened,
    '--vt-btn-soft': `color-mix(in srgb, ${color} 16%, transparent)`,
    // 透明或无法解析的颜色与 Vuetify 一致：沿用表面正文色
    '--vt-btn-on-color': getForeground(color) ?? 'var(--vt-color-on-surface)'
  }
})

function handleClick(event: MouseEvent): void {
  if (isDisabled.value || props.loading) {
    event.preventDefault()
    return
  }
  if (routerLink && props.to) routerLink.navigate?.(event)
  groupItem?.toggle()
}
</script>

<template>
  <ButtonRoot
    v-bind="$attrs"
    :as="isLink ? 'a' : 'button'"
    :href="isLink ? linkHref : undefined"
    :type="type"
    :disabled="isDisabled"
    :loading="loading"
    :value="valueAttr"
    class="vt-btn"
    :class="selectedClass"
    :style="[sizeStyle, dimensionStyle, customColorStyle]"
    :aria-pressed="ariaPressed"
    :data-variant="variant"
    :data-color="normalizedColor"
    :data-size="String(size)"
    :data-density="density"
    :data-block="block ? '' : undefined"
    :data-icon="icon ? '' : undefined"
    :data-flat="isFlat ? '' : undefined"
    :data-rounded="rounded != null && rounded !== false ? String(rounded) : undefined"
    :data-active="isActive ? '' : undefined"
    :tabindex="loading ? -1 : undefined"
    @click="handleClick"
  >
    <span v-if="!icon && (prependIcon || $slots.prepend)" class="vt-btn__prepend">
      <slot v-if="$slots.prepend" name="prepend" />
      <BtnIcon v-else-if="prependIcon" :icon="prependIcon" />
    </span>

    <span class="vt-btn__content" data-no-activator>
      <BtnIcon v-if="!$slots.default && typeof icon === 'string'" :icon="icon" />
      <slot v-else>{{ text }}</slot>
    </span>

    <span v-if="!icon && (appendIcon || $slots.append)" class="vt-btn__append">
      <slot v-if="$slots.append" name="append" />
      <BtnIcon v-else-if="appendIcon" :icon="appendIcon" />
    </span>

    <span v-if="loading" class="vt-btn__loader">
      <slot name="loader">
        <span class="vt-btn__spinner" aria-hidden="true" />
      </slot>
    </span>
  </ButtonRoot>
</template>
