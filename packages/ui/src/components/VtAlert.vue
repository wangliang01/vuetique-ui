<script setup lang="ts">
/**
 * VtAlert —— 提示条（对齐 Vuetify VAlert 的常用子集）。
 *
 * 覆盖 管理后台模板里的实际用法：type（success / info / warning / error 的默认图标与语义色）、
 * variant（默认 flat）、density（默认 comfortable，取自 默认主题默认值）、color、closable
 *（内置关闭按钮 + v-model / click:close）、icon（false 隐藏 / 字符串覆盖）、elevation、title / text。
 * 样式见 styles/alert.css。
 */
import { computed, useAttrs, useSlots, type CSSProperties } from 'vue'
import { useControllableState } from '@vuetique/core'
import VtAlertTitle from './VtAlertTitle.vue'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import { getForeground } from '../utils/color'
import type { AlertDensity, AlertType, AlertVariant } from './types'

defineOptions({ name: 'VtAlert', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 提示类型：决定默认图标与语义色（success / info / warning / error） */
    type?: AlertType
    /** 视觉变体，默认 flat（对齐 Vuetify VAlert） */
    variant?: AlertVariant
    /** 行高密度，默认 comfortable（默认主题默认值 覆盖 Vuetify 的 default） */
    density?: AlertDensity
    /** 语义色（primary / secondary / success / info / warning / danger / error）或任意 CSS 颜色；不传时取 type */
    color?: string
    /** 显示内置关闭按钮 */
    closable?: boolean
    /** 关闭按钮的可访问名称，默认「关闭」 */
    closeLabel?: string
    /** 图标：false 隐藏默认图标；字符串覆盖默认图标；不传时按 type 取默认图标 */
    icon?: boolean | string
    /** 受控显示状态（v-model）；不传时为非受控，点击关闭后自行隐藏 */
    modelValue?: boolean
    /** 标题（渲染为 VtAlertTitle） */
    title?: string | number
    /** 正文 */
    text?: string | number
    /** 阴影档位 0–24；elevated 变体默认 1，其余变体默认 0 */
    elevation?: number | string
  }>(),
  {
    variant: 'flat',
    density: 'comfortable',
    closable: false,
    closeLabel: '关闭',
    icon: undefined,
    modelValue: undefined,
    elevation: undefined
  }
)

const emit = defineEmits<{
  'click:close': [event: MouseEvent]
  'update:modelValue': [value: boolean]
}>()

const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error'
] as const

const attrs = useAttrs()
const slots = useSlots()

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

function parseElevation(value: number | string | null | undefined): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const level = Number(value)
  return Number.isInteger(level) && level >= 0 && level <= 24 ? level : undefined
}

const [isActive, setActive] = useControllableState<boolean>({
  prop: () => props.modelValue,
  defaultProp: true,
  onChange: (value) => emit('update:modelValue', value)
})

const role = computed(() => (typeof attrs.role === 'string' && attrs.role) || 'alert')

/** 与 Vuetify 一致：icon=false 隐藏；字符串优先；否则按 type 取 默认主题默认图标 */
const resolvedIcon = computed<string | undefined>(() => {
  if (props.icon === false || props.icon === true) return undefined
  if (typeof props.icon === 'string') return props.icon.trim() || undefined
  return props.type ? defaultIcons[props.type] : undefined
})

const hasTitle = computed(() => Boolean(slots.title || props.title))

/** 有效颜色：color 优先，缺省取 type（Vuetify 的 color ?? type） */
const effectiveColor = computed(() => props.color ?? props.type)

const semanticColor = computed<string | undefined>(() => {
  const color = effectiveColor.value
  return color && (SEMANTIC_COLORS as readonly string[]).includes(color) ? color : undefined
})

const isContained = computed(() => props.variant === 'elevated' || props.variant === 'flat')

/**
 * 非语义色按 CSS 颜色处理：flat / elevated 作背景，不透明色按 Vuetify getForeground 选黑 / 白前景；
 * 其余变体作文字色（underlay / 边框走 currentColor）。语义色由 alert.css 令牌映射。
 */
const colorStyle = computed<CSSProperties | undefined>(() => {
  const color = effectiveColor.value
  if (!color || semanticColor.value || !isCssColor(color)) return undefined
  if (!isContained.value) return { color }
  const foreground = getForeground(color)
  return foreground ? { backgroundColor: color, color: foreground } : { backgroundColor: color }
})

/** 显式 elevation 优先；否则 elevated 默认 1（Vuetify VAlert 的 elevated 阴影），其余为 0 */
const resolvedElevation = computed(() => {
  const explicit = parseElevation(props.elevation)
  if (explicit !== undefined) return explicit
  return props.variant === 'elevated' ? 1 : 0
})

const elevationStyle = computed<CSSProperties>(() => ({
  '--vt-alert-elevation':
    resolvedElevation.value > 0 ? `var(--vt-elevation-${resolvedElevation.value})` : 'none'
}))

const rootStyle = computed<CSSProperties[]>(() =>
  colorStyle.value ? [elevationStyle.value, colorStyle.value] : [elevationStyle.value]
)

function handleClose(event: MouseEvent): void {
  setActive(false)
  emit('click:close', event)
}
</script>

<template>
  <div
    v-if="isActive"
    v-bind="$attrs"
    class="vt-alert"
    data-vt-part="alert"
    :role="role"
    :data-type="type"
    :data-variant="variant"
    :data-density="density"
    :data-color="semanticColor"
    :data-elevation="resolvedElevation"
    :style="rootStyle"
  >
    <span class="vt-alert__underlay" aria-hidden="true" />
    <div v-if="resolvedIcon" class="vt-alert__prepend" data-vt-part="alert-prepend">
      <VtIcon :icon="resolvedIcon" class="vt-alert__icon" :size="22" />
    </div>
    <div class="vt-alert__content" data-vt-part="alert-content">
      <VtAlertTitle v-if="hasTitle">
        <slot name="title">{{ title }}</slot>
      </VtAlertTitle>
      <slot name="text">{{ text }}</slot>
      <slot />
    </div>
    <div v-if="closable" class="vt-alert__close" data-vt-part="alert-close">
      <button
        type="button"
        class="vt-alert__close-btn"
        :aria-label="closeLabel"
        @click="handleClose"
      >
        <VtIcon :icon="defaultIcons.close" :size="20" />
      </button>
    </div>
  </div>
</template>
