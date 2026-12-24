<script setup lang="ts">
/**
 * VtProgressLinear —— 线性进度条（对齐 Vuetify VProgressLinear 3.6.13 + 默认主题全局默认 props）。
 *
 * 默认主题默认值 的 VProgressLinear 默认：height 6、rounded / roundedBar 开启、
 * bg-color 为轨道色（--vt-color-fill，对应 默认主题的 --v-track-bg）；此处沿用。
 *
 * 行为与 DOM 以 Vuetify 源码为准：
 *   - role="progressbar" + aria-valuemin / aria-valuemax / aria-valuenow；
 *     indeterminate 时不输出 aria-valuenow，active=false 时 height=0 且 aria-hidden="true"
 *   - model-value / max 归一化为 0–100 的百分比（超出范围截断），buffer-value 同理
 *   - 结构：stream（可选）→ background → buffer → determinate 或 indeterminate(long/short) → content
 *   - reverse 与 ConfigProvider 的 dir 共同决定方向（isRtl !== reverse，与 Vuetify 一致）
 *
 * 颜色：语义色映射到 --vt-color-* 令牌，自定义 CSS 颜色原样写入局部 CSS 变量；
 * 取色优先级与 Vuetify 一致：bar = color，background = bg-color || color，
 * buffer = buffer-color || bg-color || color。传 bg-color="" 可让轨道回退为 color。
 */
import { computed, useAttrs, type CSSProperties } from 'vue'
import { useConfig } from '@vuetique/core'
import type { ProgressRounded } from './types'

defineOptions({ name: 'VtProgressLinear', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 当前进度值（v-model），默认 0 */
    modelValue?: number | string
    /** 进度最大值，默认 100 */
    max?: number | string
    /** 高度，默认 6（默认主题默认值 覆盖，Vuetify 默认 4） */
    height?: number | string
    /** 进度条颜色（语义色名或任意 CSS 颜色） */
    color?: string
    /** 轨道背景色，默认 var(--vt-color-fill)（默认主题的轨道色） */
    bgColor?: string
    /** 轨道背景不透明度 */
    bgOpacity?: number | string
    /** 缓冲进度值（视频等缓冲场景） */
    bufferValue?: number | string
    /** 缓冲条颜色，默认 buffer-color → bg-color → color */
    bufferColor?: string
    /** 缓冲条不透明度；stream 虚线流也使用它 */
    bufferOpacity?: number | string
    /** 不确定进度：显示 long / short 两条循环动画条 */
    indeterminate?: boolean
    /** 容器圆角：存在即为胶囊形 */
    rounded?: ProgressRounded
    /** 内部进度条圆角（与 rounded 共用时继承容器圆角） */
    roundedBar?: boolean
    /** 缓冲流虚线（配合 buffer-value） */
    stream?: boolean
    /** 确定进度的斜纹动画 */
    striped?: boolean
    /** 反转方向 */
    reverse?: boolean
    /** 是否处于活跃状态；false 时高度归零并标记 aria-hidden */
    active?: boolean
    /** 渲染的标签，默认 div */
    tag?: string
  }>(),
  {
    modelValue: 0,
    max: 100,
    // 以下默认值对齐管理后台风格的默认值 的 VProgressLinear
    height: 6,
    color: undefined,
    bgColor: 'var(--vt-color-fill)',
    bgOpacity: undefined,
    bufferValue: 0,
    bufferColor: undefined,
    bufferOpacity: undefined,
    indeterminate: false,
    rounded: true,
    roundedBar: true,
    stream: false,
    striped: false,
    reverse: false,
    active: true,
    tag: 'div'
  }
)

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
  'surface-muted': '--vt-color-surface-muted',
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

function parseOpacity(value: number | string | undefined): number | undefined {
  if (value === undefined || value === '') return undefined
  const opacity = parseFloat(String(value))
  return Number.isNaN(opacity) ? undefined : opacity
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value))
}

const config = useConfig()
const isRtl = computed(() => config.value.dir === 'rtl')
/** Vuetify：isReversed = isRtl !== reverse */
const isReversed = computed(() => isRtl.value !== props.reverse)

const max = computed(() => parseFloat(String(props.max)))
const height = computed(() => parseFloat(String(props.height)))
const normalizedValue = computed(() =>
  clamp((parseFloat(String(props.modelValue)) / max.value) * 100)
)
const normalizedBuffer = computed(() =>
  clamp((parseFloat(String(props.bufferValue)) / max.value) * 100)
)

const barColor = computed(() => resolveColor(props.color))
const background = computed(() => resolveColor(props.bgColor) ?? barColor.value)
const bufferColor = computed(() => resolveColor(props.bufferColor) ?? background.value)

const semanticColor = computed(() =>
  props.color && SEMANTIC_COLORS[props.color] ? props.color : undefined
)
const semanticBgColor = computed(() =>
  props.bgColor && SEMANTIC_COLORS[props.bgColor] ? props.bgColor : undefined
)

const rootStyle = computed<CSSProperties>(() => {
  const style: Record<string, string> = {
    height: props.active ? (toUnit(height.value) ?? '0px') : '0px',
    '--vt-progress-linear-height': toUnit(height.value) ?? '0px'
  }
  if (barColor.value) style['--vt-progress-linear-bar-color'] = barColor.value
  if (background.value) style['--vt-progress-linear-bg-color'] = background.value
  if (bufferColor.value) style['--vt-progress-linear-buffer-color'] = bufferColor.value
  return style
})

const attrs = useAttrs()
const rootAttrs = computed(() => {
  const { style: _style, ...rest } = attrs
  return rest
})

const backgroundStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  const opacity = parseOpacity(props.bgOpacity)
  if (opacity !== undefined) style.opacity = opacity
  // stream 模式下背景让位给 stream 虚线
  if (props.stream) style.width = 0
  return style
})

const bufferStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = { width: `${normalizedBuffer.value}%` }
  const opacity = parseOpacity(props.bufferOpacity)
  if (opacity !== undefined) style.opacity = opacity
  return style
})

const barStyle = computed<CSSProperties>(() => ({ width: `${normalizedValue.value}%` }))

const streamStyle = computed<CSSProperties>(() => {
  const style: Record<string, string | number> = {
    [isReversed.value ? 'left' : 'right']: toUnit(-height.value) ?? '0px',
    borderTop: `${toUnit(height.value / 2)} dotted`,
    top: `calc(50% - ${toUnit(height.value / 4)})`,
    width: `${100 - normalizedBuffer.value}%`,
    '--vt-progress-linear-stream-to': toUnit(height.value * (isReversed.value ? 1 : -1)) ?? '0px'
  }
  const opacity = parseOpacity(props.bufferOpacity)
  if (opacity !== undefined) style.opacity = opacity
  return style
})
</script>

<template>
  <component
    :is="tag"
    :style="[rootStyle, attrs.style]"
    v-bind="rootAttrs"
    class="vt-progress-linear"
    data-vt-part="progress-linear"
    :data-color="semanticColor"
    :data-bg-color="semanticBgColor"
    :data-indeterminate="indeterminate ? '' : undefined"
    :data-rounded="rounded ? '' : undefined"
    :data-rounded-bar="roundedBar ? '' : undefined"
    :data-stream="stream ? '' : undefined"
    :data-striped="striped ? '' : undefined"
    :data-reverse="isReversed ? '' : undefined"
    :data-active="active ? '' : undefined"
    role="progressbar"
    :aria-hidden="active ? 'false' : 'true'"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="indeterminate ? undefined : normalizedValue"
  >
    <div
      v-if="stream"
      class="vt-progress-linear__stream"
      data-vt-part="progress-linear-stream"
      aria-hidden="true"
      :style="streamStyle"
    />
    <div
      class="vt-progress-linear__background"
      data-vt-part="progress-linear-background"
      aria-hidden="true"
      :style="backgroundStyle"
    />
    <div
      class="vt-progress-linear__buffer"
      data-vt-part="progress-linear-buffer"
      aria-hidden="true"
      :style="bufferStyle"
    />
    <div
      v-if="!indeterminate"
      class="vt-progress-linear__determinate"
      data-vt-part="progress-linear-determinate"
      aria-hidden="true"
      :style="barStyle"
    />
    <div
      v-else
      class="vt-progress-linear__indeterminate"
      data-vt-part="progress-linear-indeterminate"
      aria-hidden="true"
    >
      <div class="vt-progress-linear__indeterminate long" />
      <div class="vt-progress-linear__indeterminate short" />
    </div>
    <div
      v-if="$slots.default"
      class="vt-progress-linear__content"
      data-vt-part="progress-linear-content"
    >
      <slot :value="normalizedValue" :buffer="normalizedBuffer" />
    </div>
  </component>
</template>
