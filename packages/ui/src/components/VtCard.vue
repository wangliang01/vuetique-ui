<script setup lang="ts">
/**
 * VtCard —— 卡片容器（对齐 Vuetify VCard）。
 * 默认 variant="elevated"（对齐 Vuetify 默认）且默认阴影为 elevation 6（管理后台模板 $card-elevation: 6）。
 * 可用子组件组合（VtCardItem / VtCardTitle / VtCardSubtitle / VtCardText / VtCardActions），
 * 也可用 title / subtitle / text props 与 title / subtitle / prepend / append / text / actions 插槽快捷书写。
 */
import { computed, useSlots, type CSSProperties } from 'vue'
import VtCardItem from './VtCardItem.vue'
import VtCardText from './VtCardText.vue'
import VtCardActions from './VtCardActions.vue'
import { getForeground } from '../utils/color'
import type { CardRounded, CardVariant } from './types'

defineOptions({ name: 'VtCard', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 视觉变体（默认 elevated） */
    variant?: CardVariant
    /** 阴影档位 0–24；不传时 elevated 用 默认主题默认的 6，其余变体为 0 */
    elevation?: number | string
    /** 语义色（primary / secondary / success / info / warning / danger）或任意 CSS 颜色 */
    color?: string
    /** 圆角：默认 6px；true 同默认，false / 0 为直角，或 sm / lg / xl / pill / circle / shaped */
    rounded?: CardRounded
    /** 去掉阴影（等价于 Vuetify 的 flat） */
    flat?: boolean
    /** 添加 thin 边框并默认去掉阴影 */
    border?: boolean
    /** 加载中：顶部显示 2px 进度条并标记 aria-busy（不禁止交互，与 Vuetify 一致） */
    loading?: boolean
    /** 禁用：不响应指针、内容降低不透明度、tabindex=-1 */
    disabled?: boolean
    /** 标题（等价于在 VtCardItem 中放 VtCardTitle） */
    title?: string | number
    /** 副标题 */
    subtitle?: string | number
    /** 正文（等价于放一个 VtCardText） */
    text?: string | number
    /** 渲染的标签，默认 div */
    tag?: string
    /** 尺寸：数字与数字字符串按 px，其余字符串原样（对齐 Vuetify dimension props） */
    width?: number | string
    height?: number | string
    minWidth?: number | string
    minHeight?: number | string
    maxWidth?: number | string
    maxHeight?: number | string
  }>(),
  {
    variant: 'elevated',
    rounded: undefined,
    flat: false,
    border: false,
    loading: false,
    disabled: false,
    tag: 'div'
  }
)

const slots = useSlots()
const hasCardItem = computed(
  () =>
    props.title != null ||
    props.subtitle != null ||
    Boolean(slots.title || slots.subtitle || slots.prepend || slots.append)
)
const hasText = computed(() => props.text != null || Boolean(slots.text))

function parseElevation(value: number | string | null | undefined): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const level = Number(value)
  return Number.isInteger(level) && level >= 0 && level <= 24 ? level : undefined
}

/** 与 Vuetify convertToUnit 一致：数字与数字字符串转 px，其余字符串原样，空值不输出 */
function convertToUnit(value: number | string | undefined): string | undefined {
  if (value === undefined || value === '') return undefined
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return String(value)
  return `${numeric}px`
}

/** 显式 elevation 优先；其次 flat / border 为 0；否则仅 elevated 默认用 6（管理后台模板 $card-elevation: 6） */
const resolvedElevation = computed(() => {
  const explicit = parseElevation(props.elevation)
  if (explicit !== undefined) return explicit
  if (props.flat || props.border) return 0
  return props.variant === 'elevated' ? 6 : 0
})

/** 0 级显式输出 none：避免嵌套卡片继承外层 `--vt-card-elevation` 的阴影 */
const elevationStyle = computed<CSSProperties>(() => ({
  '--vt-card-elevation':
    resolvedElevation.value > 0 ? `var(--vt-elevation-${resolvedElevation.value})` : 'none'
}))

const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

const semanticColor = computed<string | undefined>(() =>
  props.color && (SEMANTIC_COLORS as readonly string[]).includes(props.color)
    ? props.color
    : undefined
)

const isContained = computed(() => props.variant === 'elevated' || props.variant === 'flat')

/**
 * 非语义色：自定义 CSS 颜色在实底变体里作背景，其余变体里作文字色（语义色由 card.css 令牌映射）。
 * 不透明背景按 Vuetify getForeground 选黑 / 白前景，避免默认文字色落在同色背景上。
 */
const colorStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color
  if (!color || semanticColor.value || !isCssColor(color)) return undefined
  if (!isContained.value) return { color }
  const foreground = getForeground(color)
  return foreground ? { backgroundColor: color, color: foreground } : { backgroundColor: color }
})

const roundedValue = computed<string | undefined>(() => {
  const rounded = props.rounded
  if (rounded === undefined || rounded === true || rounded === '') return undefined
  if (rounded === false) return '0'
  return String(rounded).trim() || undefined
})

const dimensionStyle = computed<CSSProperties>(() => ({
  width: convertToUnit(props.width),
  height: convertToUnit(props.height),
  minWidth: convertToUnit(props.minWidth),
  minHeight: convertToUnit(props.minHeight),
  maxWidth: convertToUnit(props.maxWidth),
  maxHeight: convertToUnit(props.maxHeight)
}))

const hasDimension = computed(() =>
  Object.values(dimensionStyle.value).some((value) => value !== undefined)
)

const rootStyle = computed<CSSProperties[]>(() => {
  const styles: CSSProperties[] = [elevationStyle.value]
  if (colorStyle.value) styles.push(colorStyle.value)
  if (hasDimension.value) styles.push(dimensionStyle.value)
  return styles
})
</script>

<template>
  <component
    :is="tag"
    v-bind="$attrs"
    class="vt-card"
    data-vt-part="card"
    :data-variant="variant"
    :data-color="semanticColor"
    :data-elevation="resolvedElevation"
    :data-rounded="roundedValue"
    :data-flat="flat ? '' : undefined"
    :data-border="border ? '' : undefined"
    :data-loading="loading ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    :tabindex="disabled ? -1 : undefined"
    :style="rootStyle"
  >
    <span v-if="loading" class="vt-card__loader" aria-hidden="true">
      <slot name="loader">
        <span class="vt-card__loader-bar" />
      </slot>
    </span>
    <VtCardItem v-if="hasCardItem" :title="title" :subtitle="subtitle">
      <template v-if="$slots.prepend" #prepend><slot name="prepend" /></template>
      <template v-if="$slots.title" #title><slot name="title" /></template>
      <template v-if="$slots.subtitle" #subtitle><slot name="subtitle" /></template>
      <template v-if="$slots.append" #append><slot name="append" /></template>
      <slot name="item" />
    </VtCardItem>
    <VtCardText v-if="hasText">
      <slot name="text">{{ text }}</slot>
    </VtCardText>
    <slot />
    <VtCardActions v-if="$slots.actions">
      <slot name="actions" />
    </VtCardActions>
    <span class="vt-card__underlay" aria-hidden="true" />
  </component>
</template>
