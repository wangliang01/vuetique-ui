<script setup lang="ts">
/**
 * VtChip —— 标签 / 徽章（对齐 Vuetify VChip 的常用子集 + Vuetique 默认主题 外观）。
 *
 * 与 Vuetify 的差异：默认主题默认值 将 VChip 默认设为 label: true（6px 圆角，非胶囊），
 * 这里沿用该默认；variant 默认 tonal，不传 color 时文字为 on-surface 90%。
 * 样式见 styles/chip.css，全部走 --vt-* 语义令牌与 data-* 钩子。
 */
import { computed, getCurrentInstance, ref, watch, type CSSProperties } from 'vue'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import { getForeground } from '../utils/color'
import type { ChipSize, ChipVariant } from './types'

defineOptions({ name: 'VtChip', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 语义色（primary / secondary / success / info / warning / danger / error）或任意 CSS 颜色 */
    color?: string
    /** 视觉变体，默认 tonal（对齐 Vuetify VChip） */
    variant?: ChipVariant
    /** 尺寸档位或自定义宽高（数字 / CSS 长度，与 Vuetify useSize 一致） */
    size?: ChipSize | number | string
    /** 直角标签圆角（6px）；默认主题默认值 默认 true，传 false 恢复胶囊圆角 */
    label?: boolean
    /** 显示关闭按钮；点击后隐藏并触发 click:close 与 update:modelValue(false) */
    closable?: boolean
    /** 前置图标（Iconify 图标名，如 tabler-user） */
    prependIcon?: string
    /** 后置图标（Iconify 图标名） */
    appendIcon?: string
    /** 禁用：不响应点击与键盘，不进入 tab 顺序 */
    disabled?: boolean
    /** 标签文本；未提供插槽时使用（对齐 Vuetify VChip text） */
    text?: string | number
    /** 是否显示（v-model）；关闭按钮点击后置为 false */
    modelValue?: boolean
  }>(),
  {
    variant: 'tonal',
    size: 'default',
    label: true,
    closable: false,
    disabled: false,
    modelValue: true,
    text: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'click:close': [event: MouseEvent]
  click: [event: MouseEvent | KeyboardEvent]
}>()

const PREDEFINED_SIZES = new Set<string>(['x-small', 'small', 'default', 'large', 'x-large'])
const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error'
] as const

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

const semanticColor = computed<string | undefined>(() => {
  const color = props.color?.trim()
  return color && (SEMANTIC_COLORS as readonly string[]).includes(color) ? color : undefined
})

/** 非预设尺寸按 Vuetify useSize 输出内联宽高：数字与数字字符串按 px，其余 CSS 长度原样 */
const customSize = computed(() => {
  if (PREDEFINED_SIZES.has(String(props.size))) return undefined
  if (typeof props.size === 'number') return `${props.size}px`
  const value = String(props.size ?? '').trim()
  if (!value) return undefined
  return Number.isNaN(Number(value)) ? value : `${Number(value)}px`
})

const sizeStyle = computed<CSSProperties | undefined>(() =>
  customSize.value ? { width: customSize.value, height: customSize.value } : undefined
)

const isContained = computed(() => props.variant === 'elevated' || props.variant === 'flat')

/**
 * 非语义色：自定义 CSS 颜色写入局部变量（样式文件不出现具体色值）。
 * 实底变体（elevated / flat）的不透明背景按 Vuetify getForeground 选黑 / 白前景。
 */
const customColorStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color?.trim()
  if (!color || semanticColor.value || !isCssColor(color)) return undefined
  const style: Record<string, string> = {
    '--vt-chip-accent': color,
    '--vt-chip-activated-opacity': '0.16',
    '--vt-chip-border': 'currentColor'
  }
  if (isContained.value) {
    style['--vt-chip-bg'] = color
    const foreground = getForeground(color)
    if (foreground) style['--vt-chip-on-accent'] = foreground
  }
  return style as CSSProperties
})

const rootStyle = computed<CSSProperties[]>(() => {
  const styles: CSSProperties[] = []
  if (sizeStyle.value) styles.push(sizeStyle.value)
  if (customColorStyle.value) styles.push(customColorStyle.value)
  return styles
})

const active = ref(props.modelValue)
watch(
  () => props.modelValue,
  (value) => {
    active.value = value
  }
)

const instance = getCurrentInstance()

/** 与 Vuetify useLink 一致：父级绑定了 click 监听才进入可点击态 */
function hasClickListener(): boolean {
  const vnodeProps = instance?.vnode.props
  return Boolean(vnodeProps && (vnodeProps.onClick || vnodeProps.onClickOnce))
}

function isClickable(): boolean {
  return !props.disabled && hasClickListener()
}

function handleClick(event: MouseEvent | KeyboardEvent): void {
  if (props.disabled) {
    event.preventDefault()
    return
  }
  emit('click', event)
}

function handleKeydown(event: KeyboardEvent): void {
  if (!isClickable() || event.target !== event.currentTarget) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  emit('click', event)
}

function handleClose(event: MouseEvent): void {
  event.preventDefault()
  event.stopPropagation()
  if (props.disabled) return
  active.value = false
  emit('update:modelValue', false)
  emit('click:close', event)
}
</script>

<template>
  <span
    v-if="active"
    v-bind="$attrs"
    class="vt-chip"
    data-vt-part="chip"
    :data-variant="variant"
    :data-color="semanticColor"
    :data-size="String(size)"
    :data-label="label ? '' : undefined"
    :data-clickable="isClickable() ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :tabindex="isClickable() ? 0 : undefined"
    :aria-disabled="disabled && hasClickListener() ? 'true' : undefined"
    :style="rootStyle"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <span v-if="isClickable()" class="vt-chip__overlay" aria-hidden="true" />
    <span class="vt-chip__underlay" aria-hidden="true" />
    <span v-if="prependIcon || $slots.prepend" class="vt-chip__prepend">
      <slot name="prepend">
        <VtIcon v-if="prependIcon" :icon="prependIcon" class="vt-chip__icon" />
      </slot>
    </span>
    <span class="vt-chip__content">
      <slot>{{ text }}</slot>
    </span>
    <span v-if="appendIcon || $slots.append" class="vt-chip__append">
      <slot name="append">
        <VtIcon v-if="appendIcon" :icon="appendIcon" class="vt-chip__icon" />
      </slot>
    </span>
    <button
      v-if="closable || $slots.close"
      type="button"
      class="vt-chip__close"
      data-vt-part="chip-close"
      aria-label="关闭"
      :disabled="disabled"
      @click="handleClose"
    >
      <slot name="close">
        <VtIcon :icon="defaultIcons.close" class="vt-chip__close-icon" />
      </slot>
    </button>
  </span>
</template>
