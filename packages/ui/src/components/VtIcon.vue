<script setup lang="ts">
/**
 * VtIcon —— Iconify 图标（对齐 Vuetify VIcon）。
 *
 * 使用 @iconify/vue/offline + 内置离线图标集（tabler / mdi / fa 的常用子集，覆盖 管理后台模板用到的图标），
 * 渲染真实 <svg>，不发起网络请求。icon 字符串用连字符写法（tabler-home），也接受 Iconify 规范写法（tabler:home）。
 * 与 Vuetify VIcon 一致：icon 也可以是组件（如模板里通过 vite-svg-loader 导入的 SVG 组件），
 * 默认插槽里的文本也可作为图标名；图标不可用时回退渲染默认插槽内容。
 */
import {
  computed,
  Fragment,
  Text,
  useAttrs,
  useSlots,
  type Component,
  type CSSProperties,
  type VNode
} from 'vue'
import { Icon as IconifyIcon } from '@iconify/vue/offline'
import { registerPresetIcons } from '../icons'

defineOptions({ name: 'VtIcon', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** Iconify 图标名（tabler-home / tabler:home），或图标组件（如 SVG 组件） */
    icon?: string | Component
    /** 尺寸：数字或数字字符串按 px；CSS 长度原样；或档位 x-small / small / default / large / x-large（默认 default = 1.5em） */
    size?: number | string
    /** 语义色名或任意 CSS 颜色 */
    color?: string
    /** 可访问名称；不传且不可点击时为装饰性图标（aria-hidden） */
    label?: string
    /** 前置间距（放在文字 / 按钮前） */
    start?: boolean
    /** 后置间距（放在文字 / 按钮后） */
    end?: boolean
    /** 禁用：降低不透明度、禁止指针事件；可点击时 tabindex=-1 */
    disabled?: boolean
    /** 根标签名，默认 i */
    tag?: string
  }>(),
  { tag: 'i', size: 'default', start: false, end: false, disabled: false }
)

const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error',
  'high-emphasis',
  'medium-emphasis',
  'disabled'
] as const

const SIZE_KEYWORDS = ['x-small', 'small', 'default', 'large', 'x-large'] as const

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

const attrs = useAttrs()
const slots = useSlots()
registerPresetIcons()

/** 把 Iconify 规范写法 tabler:home 归一化为内置存储使用的 tabler-home */
function normalizeIconName(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/^([a-z0-9]+):/, '$1-')
}

/** 取默认插槽里的纯文本（与 Vuetify VIcon 一致：<VtIcon>tabler-home</VtIcon> 也能当图标名） */
function slotText(nodes: unknown): string {
  if (typeof nodes === 'string') return nodes.trim()
  if (typeof nodes === 'number') return String(nodes)
  if (Array.isArray(nodes)) {
    for (const node of nodes) {
      const text = slotText(node)
      if (text) return text
    }
    return ''
  }
  if (nodes && typeof nodes === 'object') {
    const vnode = nodes as VNode
    if (vnode.type === Text || vnode.type === Fragment) return slotText(vnode.children)
  }
  return ''
}

function resolveSize(size: number | string | undefined): {
  keyword?: string
  fontSize?: string
} {
  if (size === undefined || size === null || size === '') return {}
  if (typeof size === 'number') {
    return Number.isFinite(size) ? { fontSize: `${size}px` } : {}
  }
  const value = size.trim()
  if (!value) return {}
  if ((SIZE_KEYWORDS as readonly string[]).includes(value)) return { keyword: value }
  if (/^-?\d+(\.\d+)?$/.test(value)) return { fontSize: `${value}px` }
  return { fontSize: value }
}

const iconComponent = computed<Component | null>(() => {
  const icon = props.icon as unknown
  return typeof icon === 'function' || (typeof icon === 'object' && icon !== null)
    ? (icon as Component)
    : null
})

const resolvedIcon = computed(
  () =>
    (iconComponent.value ? '' : normalizeIconName(props.icon)) ||
    normalizeIconName(slotText(slots.default?.()))
)

const semanticColor = computed<string | undefined>(() =>
  props.color && (SEMANTIC_COLORS as readonly string[]).includes(props.color)
    ? props.color
    : undefined
)

const colorClass = computed<string | undefined>(() => {
  const color = props.color?.trim()
  return color && !semanticColor.value && !isCssColor(color) ? `text-${color}` : undefined
})

const sizeKeyword = computed(() => resolveSize(props.size).keyword)

const rootStyle = computed<CSSProperties | undefined>(() => {
  const style: CSSProperties = {}
  const { fontSize } = resolveSize(props.size)
  if (fontSize) style.fontSize = fontSize
  const color = props.color?.trim()
  if (color && !semanticColor.value && isCssColor(color)) style['--vt-icon-color'] = color
  return Object.keys(style).length > 0 ? style : undefined
})

const hasClick = computed(() => Boolean(attrs.onClick || attrs.onClickOnce))

const ariaLabel = computed<string | undefined>(() => {
  if (props.label) return props.label
  const label = attrs['aria-label'] ?? attrs.ariaLabel
  return typeof label === 'string' && label ? label : undefined
})

const rootAria = computed(() => {
  const clickable = hasClick.value
  const label = ariaLabel.value
  const explicitHidden = attrs['aria-hidden'] ?? attrs.ariaHidden
  const role =
    (typeof attrs.role === 'string' && attrs.role) ||
    (clickable ? 'button' : label ? 'img' : undefined)
  const hidden =
    explicitHidden !== undefined ? explicitHidden : !clickable && !label ? 'true' : undefined
  const tabindex =
    attrs.tabindex !== undefined
      ? attrs.tabindex
      : clickable
        ? props.disabled
          ? -1
          : 0
        : undefined
  return {
    role,
    'aria-label': label,
    'aria-hidden': hidden,
    'aria-disabled': props.disabled ? 'true' : undefined,
    tabindex
  }
})

const rootAttrs = computed(() => {
  const { style: _style, ...rest } = attrs
  return { ...rest, ...rootAria.value }
})
</script>

<template>
  <component
    :is="tag"
    :style="[rootStyle, attrs.style]"
    v-bind="rootAttrs"
    :class="[colorClass]"
    class="vt-icon"
    data-vt-part="icon"
    :data-color="semanticColor"
    :data-size="sizeKeyword"
    :data-clickable="hasClick ? '' : undefined"
    :data-start="start ? '' : undefined"
    :data-end="end ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <component :is="iconComponent" v-if="iconComponent" />
    <IconifyIcon v-else-if="resolvedIcon" :icon="resolvedIcon" mode="svg">
      <slot />
    </IconifyIcon>
    <slot v-else />
  </component>
</template>
