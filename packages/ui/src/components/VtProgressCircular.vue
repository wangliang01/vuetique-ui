<script setup lang="ts">
/**
 * VtProgressCircular —— 圆形进度环（对齐 Vuetify VProgressCircular 3.6.13）。
 *
 * 行为与 SVG 几何以 Vuetify 源码为准：
 *   - role="progressbar" + aria-valuemin=0 / aria-valuemax=100 / aria-valuenow（indeterminate 时省略）
 *   - 半径固定 20，直径 = 20 / (1 - width / size) * 2；描边宽 = width / size * 直径；
 *     周长 = 2π × 20，stroke-dashoffset = (100 - value) / 100 × 周长
 *   - 尺寸五档预设（16 / 24 / 32 / 48 / 64）或数字；rotate 叠加在 -90deg 起始角上
 *   - indeterminate 由 CSS 动画驱动；indeterminate="disable-shrink" 关闭收缩动画
 */
import { computed, useAttrs, type CSSProperties } from 'vue'

defineOptions({ name: 'VtProgressCircular', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 当前进度 0–100（v-model），默认 0 */
    modelValue?: number | string
    /** 描边颜色（语义色名或任意 CSS 颜色） */
    color?: string
    /** 底环颜色，默认用 --vt-color-border */
    bgColor?: string
    /** 不确定进度；传 'disable-shrink' 时关闭收缩动画 */
    indeterminate?: boolean | string
    /** 起始角度偏移（deg），默认 0；绘制始终从 -90deg 起算 */
    rotate?: number | string
    /** 描边宽度，默认 4 */
    width?: number | string
    /** 尺寸：五档预设或数字（px），默认 'default'（32px） */
    size?: string | number
    /** 渲染的标签，默认 div */
    tag?: string
  }>(),
  {
    modelValue: 0,
    color: undefined,
    bgColor: undefined,
    indeterminate: false,
    rotate: 0,
    width: 4,
    size: 'default',
    tag: 'div'
  }
)

/** Vuetify 源码常量：圆环始终画在半径 20 的 viewBox 上 */
const MAGIC_RADIUS_CONSTANT = 20
const CIRCUMFERENCE = 2 * Math.PI * MAGIC_RADIUS_CONSTANT

/** Vuetify $progress-circular-sizes：32px 基准，每档 8px */
const PRESET_SIZES: Record<string, number> = {
  'x-small': 16,
  small: 24,
  default: 32,
  large: 48,
  'x-large': 64
}

/** 语义色名 → 令牌；error 是 Vuetify 的写法，danger 是 Vuetique 的别名 */
const SEMANTIC_COLORS: Record<string, string> = {
  primary: '--vt-color-primary',
  secondary: '--vt-color-secondary',
  success: '--vt-color-success',
  info: '--vt-color-info',
  warning: '--vt-color-warning',
  danger: '--vt-color-danger',
  error: '--vt-color-danger',
  background: '--vt-color-background',
  surface: '--vt-color-surface',
  'on-background': '--vt-color-on-background',
  'on-surface': '--vt-color-on-surface',
  text: '--vt-color-text',
  'text-muted': '--vt-color-text-muted'
}

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

function resolveColor(name: string | undefined): string | undefined {
  if (!name) return undefined
  const token = SEMANTIC_COLORS[name]
  if (token) return `var(${token})`
  return isCssColor(name) ? name : undefined
}

function toUnit(value: number | string | undefined): string | undefined {
  if (value === undefined || value === '') return undefined
  const number = Number(value)
  if (Number.isNaN(number)) return String(value)
  if (!Number.isFinite(number)) return undefined
  return `${number}px`
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value))
}

const normalizedValue = computed(() => clamp(parseFloat(String(props.modelValue))))
const strokeWidthValue = computed(() => Number(props.width))

const isPreset = computed(
  () =>
    typeof props.size === 'string' && Object.prototype.hasOwnProperty.call(PRESET_SIZES, props.size)
)

/** 用于几何计算的像素尺寸：预设取固定档位；数字 / 数字字符串取原值；其他回退 max(width, 32) */
const pixelSize = computed(() => {
  if (isPreset.value) return PRESET_SIZES[String(props.size)]
  const numeric = Number(props.size)
  if (!Number.isNaN(numeric)) return numeric
  return Math.max(strokeWidthValue.value, 32)
})

const diameter = computed(
  () => (MAGIC_RADIUS_CONSTANT / (1 - strokeWidthValue.value / pixelSize.value)) * 2
)
const strokeWidth = computed(() => (strokeWidthValue.value / pixelSize.value) * diameter.value)
const strokeDashOffset = computed(
  () => `${((100 - normalizedValue.value) / 100) * CIRCUMFERENCE}px`
)

const isIndeterminate = computed(() => Boolean(props.indeterminate))
const isDisableShrink = computed(() => props.indeterminate === 'disable-shrink')

const semanticColor = computed(() =>
  props.color && SEMANTIC_COLORS[props.color] ? props.color : undefined
)

const sizeStyle = computed<CSSProperties | undefined>(() => {
  if (isPreset.value) return undefined
  const unit = toUnit(props.size)
  return unit ? { width: unit, height: unit } : undefined
})

const rootStyle = computed<CSSProperties[]>(() => {
  const styles: CSSProperties[] = []
  if (sizeStyle.value) styles.push(sizeStyle.value)
  const color = resolveColor(props.color)
  if (color) styles.push({ color })
  const underlayColor = resolveColor(props.bgColor)
  if (underlayColor) {
    styles.push({ '--vt-progress-circular-underlay-color': underlayColor } as CSSProperties)
  }
  return styles
})

const attrs = useAttrs()
const rootAttrs = computed(() => {
  const { style: _style, ...rest } = attrs
  return rest
})
</script>

<template>
  <component
    :is="tag"
    :style="[rootStyle, attrs.style]"
    v-bind="rootAttrs"
    class="vt-progress-circular"
    data-vt-part="progress-circular"
    :data-color="semanticColor"
    :data-size="isPreset ? String(size) : undefined"
    :data-indeterminate="isIndeterminate ? '' : undefined"
    :data-disable-shrink="isDisableShrink ? '' : undefined"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="isIndeterminate ? undefined : normalizedValue"
  >
    <svg
      class="vt-progress-circular__svg"
      data-vt-part="progress-circular-svg"
      xmlns="http://www.w3.org/2000/svg"
      :viewBox="`0 0 ${diameter} ${diameter}`"
      :style="{ transform: `rotate(calc(-90deg + ${Number(rotate)}deg))` }"
    >
      <circle
        class="vt-progress-circular__underlay"
        data-vt-part="progress-circular-underlay"
        fill="transparent"
        cx="50%"
        cy="50%"
        :r="MAGIC_RADIUS_CONSTANT"
        :stroke-width="strokeWidth"
        :stroke-dasharray="CIRCUMFERENCE"
        stroke-dashoffset="0"
      />
      <circle
        class="vt-progress-circular__overlay"
        data-vt-part="progress-circular-overlay"
        fill="transparent"
        cx="50%"
        cy="50%"
        :r="MAGIC_RADIUS_CONSTANT"
        :stroke-width="strokeWidth"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="strokeDashOffset"
      />
    </svg>
    <div
      v-if="$slots.default"
      class="vt-progress-circular__content"
      data-vt-part="progress-circular-content"
    >
      <slot :value="normalizedValue" />
    </div>
  </component>
</template>
