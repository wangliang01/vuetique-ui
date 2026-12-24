<script setup lang="ts">
/**
 * VtAvatar —— 头像（Vuetify VAvatar 的常用子集 + Vuetique 默认主题 默认值）。
 *
 * 默认 variant="flat"（Vuetify VAvatar 默认 + 默认主题默认值 覆盖），默认圆形 50%、40px。
 *   size     五档预设（x-small 24 / small 32 / default 40 / large 48 / x-large 56）
 *            或数字 / CSS 长度；数字按 px
 *   color    语义色（primary / secondary / success / info / warning / danger / error / default）
 *            或任意 CSS 颜色；不透明自定义色在实底变体里按 getForeground 选黑 / 白前景
 *   variant  elevated / flat / tonal / outlined / text / plain
 *   icon     无默认插槽且无 image 时用 VtIcon 渲染 Iconify 图标
 *   image    无默认插槽时渲染铺满头像的 img（object-fit: cover），alt 透传给图片；
 *            与 Vuetify 的 VImg 一致：有 IntersectionObserver 时进入视口才写 src，
 *            不支持 IntersectionObserver 的环境（含测试）直接加载
 *   rounded  默认圆形 50%；true 为 6px；false / 0 直角；sm / lg / xl / pill / circle / shaped
 *   square   直角（等价 rounded="0"）；显式 rounded 优先
 */
import { computed, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue'
import VtIcon from './VtIcon.vue'
import { getForeground } from '../utils/color'
import type { AvatarRounded, AvatarVariant } from './types'

defineOptions({ name: 'VtAvatar', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 尺寸：五档预设或数字 / CSS 长度（数字按 px） */
    size?: number | string
    /** 语义色或任意 CSS 颜色 */
    color?: string
    /** 视觉变体（默认 flat） */
    variant?: AvatarVariant
    /** Iconify 图标名（无默认插槽且无 image 时渲染 VtIcon） */
    icon?: string
    /** 图片地址（无默认插槽时渲染铺满头像的 img） */
    image?: string
    /** 图片替代文本；默认空字符串视为装饰性图片 */
    alt?: string
    /** 圆角：默认圆形；true / false / 0 / sm / lg / xl / pill / circle / shaped */
    rounded?: AvatarRounded
    /** 直角（等价 rounded="0"）；显式 rounded 优先 */
    square?: boolean
  }>(),
  {
    size: 'default',
    variant: 'flat',
    alt: '',
    rounded: undefined,
    square: false
  }
)

const PREDEFINED_SIZES = ['x-small', 'small', 'default', 'large', 'x-large'] as const

/** 默认主题用 error / default；danger 是 Vuetique 的别名，与 error 指向同一组令牌 */
const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error',
  'default'
] as const

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

/** 与 Vuetify convertToUnit 一致：数字 / 数字字符串补 px，其余字符串原样 */
function convertToUnit(value: number | string | undefined): string | undefined {
  if (value == null || value === '') return undefined
  const numeric = Number(value)
  return Number.isNaN(numeric) ? String(value) : `${numeric}px`
}

const predefinedSize = computed<string | undefined>(() =>
  (PREDEFINED_SIZES as readonly string[]).includes(String(props.size))
    ? String(props.size)
    : undefined
)

/** 预设档位由 CSS 的 --vt-avatar-height 控制；其余尺寸写内联宽高（与 Vuetify useSize 一致） */
const sizeStyle = computed<CSSProperties | undefined>(() => {
  if (predefinedSize.value) return undefined
  const size = convertToUnit(props.size)
  return size ? { width: size, height: size } : undefined
})

const semanticColor = computed<string | undefined>(() =>
  props.color && (SEMANTIC_COLORS as readonly string[]).includes(props.color)
    ? props.color
    : undefined
)

const isContained = computed(() => props.variant === 'elevated' || props.variant === 'flat')

/**
 * 非语义色：任意 CSS 颜色在实底变体里作背景，其余变体里作文字色；
 * 不透明背景按 Vuetify getForeground 选黑 / 白前景，透明或无法解析时沿用当前文字色。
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
  if (rounded !== undefined) {
    if (rounded === true || rounded === '') return 'true'
    if (rounded === false) return '0'
    return String(rounded).trim() || undefined
  }
  if (props.square) return '0'
  return undefined
})

const rootStyle = computed<CSSProperties[]>(() => {
  const styles: CSSProperties[] = []
  if (sizeStyle.value) styles.push(sizeStyle.value)
  if (colorStyle.value) styles.push(colorStyle.value)
  return styles
})

/** 与 Vuetify VImg 默认 eager=false 一致：视口外头像不发起图片加载 */
const rootEl = ref<HTMLElement | null>(null)
const loadedImage = ref<string | undefined>(canObserve() ? undefined : props.image)
function canObserve() {
  return typeof window !== 'undefined' && typeof IntersectionObserver !== 'undefined'
}
let observer: IntersectionObserver | null = null

function disconnectObserver() {
  observer?.disconnect()
  observer = null
}

function observeImage() {
  disconnectObserver()
  if (!props.image) {
    loadedImage.value = undefined
    return
  }
  if (!canObserve() || !rootEl.value) {
    loadedImage.value = props.image
    return
  }
  loadedImage.value = undefined
  observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      loadedImage.value = props.image
      disconnectObserver()
    }
  })
  observer.observe(rootEl.value)
}

onMounted(observeImage)
watch(() => props.image, observeImage)
onBeforeUnmount(disconnectObserver)
</script>

<template>
  <div
    ref="rootEl"
    v-bind="$attrs"
    class="vt-avatar"
    data-vt-part="avatar"
    :data-variant="variant"
    :data-color="semanticColor"
    :data-size="predefinedSize"
    :data-rounded="roundedValue"
    :style="rootStyle"
  >
    <slot v-if="$slots.default" />
    <template v-else-if="image">
      <img v-if="loadedImage" class="vt-avatar__image" :src="loadedImage" :alt="alt" />
    </template>
    <VtIcon v-else-if="icon" :icon="icon" />
    <span class="vt-avatar__underlay" aria-hidden="true" />
  </div>
</template>
