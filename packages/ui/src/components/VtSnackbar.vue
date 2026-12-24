<script setup lang="ts">
/**
 * VtSnackbar —— 短消息提示条（对齐 Vuetify VSnackbar 的常用子集 + Vuetique 默认主题 默认值）。
 *
 * 覆盖 管理后台模板里的实际用法：v-model、location（top / bottom / start / end / center 及其组合）、
 * timeout（-1 常驻）、color、text、variant、multi-line、vertical、timer 进度条、
 * 悬停暂停计时、过渡、#actions 插槽、#text 与 #activator 插槽。
 *
 * 无头能力复用 @vuetique/core：useControllableState（受控 / 非受控）、Portal（传送到 body）。
 * 计时、悬停暂停与下滑关闭在这里实现，样式见 styles/snackbar.css。
 */
import { computed, onBeforeUnmount, ref, watch, type CSSProperties } from 'vue'
import { Portal, useControllableState } from '@vuetique/core'
import { getForeground } from '../utils/color'
import type { SnackbarLocation, SnackbarTransition, SnackbarVariant } from './types'

defineOptions({ name: 'VtSnackbar', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控显示状态（v-model）；不传时为非受控 */
    modelValue?: boolean
    /** 非受控初始显示状态 */
    defaultOpen?: boolean
    /** 显示位置（Vuetify location 词汇），默认 bottom */
    location?: SnackbarLocation
    /** 自动隐藏毫秒数；-1 表示不自动隐藏（对齐 Vuetify），默认 5000 */
    timeout?: number | string
    /** 语义色（primary / success / info / warning / danger / error）或任意 CSS 颜色 */
    color?: string
    /** 正文（默认插槽与 text 插槽为空时使用） */
    text?: string
    /** 视觉变体，默认 flat */
    variant?: SnackbarVariant
    /** 多行布局：加大最小高度 */
    multiLine?: boolean
    /** 竖排：操作区移到正文下方 */
    vertical?: boolean
    /** 显示剩余时间进度条；字符串表示进度条颜色 */
    timer?: boolean | string
    /** 圆角取值（对齐 Vuetify rounded） */
    rounded?: boolean | number | string
    /** 过渡名（Vuetify 过渡名，内部映射到 vt-*）；false 关闭过渡 */
    transition?: SnackbarTransition
    /** 容器 z-index */
    zIndex?: number | string
    /** 内容元素 id */
    id?: string
  }>(),
  {
    modelValue: undefined,
    defaultOpen: false,
    location: 'bottom',
    timeout: 5000,
    color: undefined,
    text: undefined,
    variant: 'flat',
    multiLine: false,
    vertical: false,
    timer: false,
    rounded: undefined,
    transition: 'v-snackbar-transition',
    zIndex: undefined,
    id: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  /** 离场过渡结束（根节点卸载后） */
  'after-leave': []
}>()

const [isActive, setActive] = useControllableState<boolean>({
  prop: () => props.modelValue,
  defaultProp: props.defaultOpen,
  onChange: (value) => emit('update:modelValue', value)
})

/* ---------- 过渡名：Vuetify 名 → vt-*；自定义名原样透传 ---------- */
const TRANSITIONS: Record<string, string> = {
  'v-snackbar-transition': 'vt-snackbar-transition',
  'snackbar-transition': 'vt-snackbar-transition',
  'fade-transition': 'vt-fade-transition',
  'scale-transition': 'vt-scale-transition',
  'scroll-y-transition': 'vt-scroll-y-transition',
  'scroll-y-reverse-transition': 'vt-scroll-y-reverse-transition',
  'scroll-x-transition': 'vt-scroll-x-transition',
  'slide-y-transition': 'vt-slide-y-transition'
}

const transitionName = computed<string | undefined>(() => {
  if (props.transition === false) return undefined
  return TRANSITIONS[props.transition] ?? props.transition
})

/* ---------- 位置 ---------- */
const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']

const semanticColor = computed<string | undefined>(() =>
  props.color && SEMANTIC_COLORS.includes(props.color) ? props.color : undefined
)

/** 与 Vuetify isCssColor 一致：#hex / var(--*) / rgb() / rgba() / hsl() / hsla() */
function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

/** 自定义色内联到包装层：flat / elevated 作背景并按对比度选前景；其余变体作文字色 */
const customStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color
  if (!color || semanticColor.value || !isCssColor(color)) return undefined
  if (props.variant === 'flat' || props.variant === 'elevated') {
    const foreground = getForeground(color)
    return foreground ? { backgroundColor: color, color: foreground } : { backgroundColor: color }
  }
  return { color }
})

const roundedStyle = computed<CSSProperties | undefined>(() => {
  const value = props.rounded
  if (value === undefined) return undefined
  if (value === true) return { borderRadius: 'var(--vt-radius-lg)' }
  if (value === false) return { borderRadius: '0' }
  if (typeof value === 'number') return { borderRadius: `${value}px` }
  if (typeof value === 'string') {
    const named: Record<string, string> = {
      sm: 'var(--vt-radius-sm)',
      md: 'var(--vt-radius-md)',
      lg: 'var(--vt-radius-lg)',
      xl: 'var(--vt-radius-xl)',
      pill: '9999px',
      circle: '50%',
      shaped: 'var(--vt-radius-lg) 0'
    }
    return { borderRadius: named[value] ?? value }
  }
  return undefined
})

const rootStyle = computed<CSSProperties | undefined>(() =>
  props.zIndex !== undefined ? { zIndex: String(props.zIndex) } : undefined
)

/* ---------- 计时：timeout 自动关闭，悬停暂停 ---------- */
const remaining = ref(Number(props.timeout))
let deadline = 0
let timer: ReturnType<typeof setTimeout> | undefined
let ticker: ReturnType<typeof setInterval> | undefined

function clearTimers(): void {
  if (timer !== undefined) clearTimeout(timer)
  if (ticker !== undefined) clearInterval(ticker)
  timer = undefined
  ticker = undefined
}

function tick(): void {
  remaining.value = Math.max(0, deadline - Date.now())
}

function startTimeout(): void {
  clearTimers()
  const timeout = Number(props.timeout)
  remaining.value = timeout
  if (!isActive.value || timeout < 0) return
  deadline = Date.now() + timeout
  timer = setTimeout(() => setActive(false), timeout)
  ticker = setInterval(tick, 100)
}

watch(
  () => [isActive.value, props.timeout],
  () => startTimeout(),
  { immediate: true }
)

onBeforeUnmount(clearTimers)

function pause(): void {
  if (!isActive.value) return
  tick()
  clearTimers()
}

function resume(): void {
  if (!isActive.value) return
  const timeout = Number(props.timeout)
  if (timeout < 0) return
  const left = remaining.value
  if (left <= 0) {
    setActive(false)
    return
  }
  deadline = Date.now() + left
  timer = setTimeout(() => setActive(false), left)
  ticker = setInterval(tick, 100)
}

/* ---------- 下滑关闭（触屏） ---------- */
let startY = 0

function onTouchstart(event: TouchEvent): void {
  startY = event.touches[0]?.clientY ?? 0
}

function onTouchend(event: TouchEvent): void {
  const end = event.changedTouches[0]?.clientY ?? 0
  if (Math.abs(end - startY) > 50) setActive(false)
}

/* ---------- 渲染 ---------- */
const rendered = ref(isActive.value)
const contentId = computed(() => props.id)
const hasContent = computed(() => Boolean(props.text))

function close(): void {
  setActive(false)
}

function handleAfterLeave(): void {
  rendered.value = false
  emit('after-leave')
}

watch(isActive, (value) => {
  if (value) rendered.value = true
})

const resolvedTimerColor = computed(() => (typeof props.timer === 'string' ? props.timer : 'info'))

const progress = computed(() => {
  const timeout = Number(props.timeout)
  if (timeout <= 0) return 100
  return Math.min(100, Math.max(0, (remaining.value / timeout) * 100))
})
</script>

<template>
  <Portal v-if="rendered">
    <div
      v-bind="$attrs"
      class="vt-snackbar"
      data-vt-part="snackbar"
      :data-location="location"
      :data-state="isActive ? 'open' : 'closed'"
      :data-vertical="vertical ? '' : undefined"
      :data-multi-line="multiLine && !vertical ? '' : undefined"
      :style="rootStyle"
    >
      <Transition :name="transitionName" appear @after-leave="handleAfterLeave">
        <div
          v-if="isActive"
          class="vt-snackbar__wrapper"
          data-vt-part="snackbar-wrapper"
          :data-variant="variant"
          :data-color="semanticColor"
          :style="[customStyle, roundedStyle]"
          @pointerenter="pause"
          @pointerleave="resume"
          @touchstart.passive="onTouchstart"
          @touchend="onTouchend"
        >
          <div
            v-if="timer && remaining > 0"
            class="vt-snackbar__timer"
            data-vt-part="snackbar-timer"
            :data-color="resolvedTimerColor"
            aria-hidden="true"
          >
            <div class="vt-snackbar__timer-bar" :style="{ width: `${progress}%` }" />
          </div>

          <div
            v-if="hasContent || $slots.default || $slots.text"
            :id="contentId"
            class="vt-snackbar__content"
            data-vt-part="snackbar-content"
            role="status"
            aria-live="polite"
          >
            <slot name="text">{{ text }}</slot>
            <slot />
          </div>

          <div v-if="$slots.actions" class="vt-snackbar__actions" data-vt-part="snackbar-actions">
            <slot name="actions" :is-active="isActive" :close="close" />
          </div>
        </div>
      </Transition>
    </div>
  </Portal>
</template>
