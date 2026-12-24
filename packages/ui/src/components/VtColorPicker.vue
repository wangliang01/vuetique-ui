<script setup lang="ts">
/**
 * VtColorPicker —— 颜色选择器（对齐 Vuetify VColorPicker 的核心子集）。
 *
 * 覆盖：饱和 / 明度面板（CSS 渐变 + 指针 / 键盘，不依赖 canvas）、色相滑杆、
 * 透明度滑杆（hideAlpha）、HEX / RGB / HSL 文本输入与模式切换（mode / modes）、
 * 预设色（showSwatches / swatches / swatchesMaxHeight）、hideInputs、hideCanvas、
 * elevation、disabled；v-model 回写大写规范化 hex（alpha < 1 时为 8 位 #RRGGBBAA）。
 * 未包含 Vuetify 的 eyedropper、rgba / hsla / hexa 独立模式与 canvas 像素绘制。
 * 样式见 styles/color-picker.css。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue'
import { useControllableState } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'
import { getForeground } from '../utils/color'
import {
  COLOR_MODES,
  clamp,
  hslToHsv,
  hsvaToCss,
  hsvaToHex,
  hsvToHsl,
  hsvToRgb,
  normalizeColor,
  parseColorToHsva,
  rgbToHsv,
  type ColorMode,
  type Hsva
} from '../utils/color-picker'

defineOptions({ name: 'VtColorPicker', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 颜色字符串（hex，也接受 rgb() / rgba() / hsl() / hsla()）；不传为非受控 */
    modelValue?: string
    /** 输入模式，默认 hex；不在 modes 中时回退到 modes 第一项 */
    mode?: ColorMode
    /** 允许切换的模式列表 */
    modes?: ColorMode[]
    /** 显示预设色块，默认 true（Vuetify 默认 false） */
    showSwatches?: boolean
    /** 预设色：单行字符串数组或多行二维数组；默认取主题语义色 */
    swatches?: string[] | string[][]
    /** 隐藏 HEX / RGB / HSL 输入与模式切换按钮 */
    hideInputs?: boolean
    /** 隐藏饱和 / 明度面板 */
    hideCanvas?: boolean
    /** 隐藏透明度滑杆 */
    hideAlpha?: boolean
    /** 阴影档位 0–24，默认 2（Vuetify $color-picker-elevation: 2） */
    elevation?: number | string
    disabled?: boolean
    /** 预设色区域最大高度，默认 150 */
    swatchesMaxHeight?: number | string
  }>(),
  {
    modelValue: undefined,
    mode: 'hex',
    modes: () => ['hex', 'rgb', 'hsl'],
    showSwatches: true,
    swatches: undefined,
    hideInputs: false,
    hideCanvas: false,
    hideAlpha: false,
    elevation: 2,
    disabled: false,
    swatchesMaxHeight: 150
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:mode': [mode: ColorMode]
}>()

const DEFAULT_HEX = '#000000'
const DEFAULT_HSVA: Hsva = { h: 0, s: 0, v: 0, a: 1 }
/** 主题语义色读取失败时的兜底（默认主题色板：primary / secondary / success / info / warning / error） */
const DEFAULT_SWATCH_COLORS = ['#7367F0', '#808390', '#28C76F', '#00BAD1', '#FF9F43', '#FF4C51']
const THEME_SWATCH_KEYS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'] as const

const RGB_CHANNELS = [
  { key: 'r', label: 'R' },
  { key: 'g', label: 'G' },
  { key: 'b', label: 'B' }
] as const

const HSL_CHANNELS = [
  { key: 'h', label: 'H', min: 0, max: 360 },
  { key: 's', label: 'S', min: 0, max: 100 },
  { key: 'l', label: 'L', min: 0, max: 100 }
] as const

type RgbKey = (typeof RGB_CHANNELS)[number]['key']
type HslKey = (typeof HSL_CHANNELS)[number]['key']

function parseElevation(value: number | string | null | undefined): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const level = Number(value)
  return Number.isInteger(level) && level >= 0 && level <= 24 ? level : undefined
}

function convertToUnit(value: number | string | undefined): string | undefined {
  if (value === undefined || value === '') return undefined
  const numeric = Number(value)
  return Number.isFinite(numeric) ? `${numeric}px` : String(value)
}

function defaultSwatchRows(): string[][] {
  return [DEFAULT_SWATCH_COLORS.slice(0, 3), DEFAULT_SWATCH_COLORS.slice(3)]
}

function normalizeSwatchRows(input: string[] | string[][]): string[][] {
  if (input.length === 0) return []
  const first = input[0]
  const rows = Array.isArray(first) ? (input as string[][]) : [input as string[]]
  return rows
    .map((row) =>
      row.map((color) => normalizeColor(color)).filter((color): color is string => Boolean(color))
    )
    .filter((row) => row.length > 0)
}

/** 从主题语义令牌读取默认预设色；SSR 或令牌不可读时返回 undefined 由调用方兜底 */
function readThemeSwatches(): string[][] | undefined {
  if (typeof window === 'undefined' || typeof document === 'undefined') return undefined
  const style = window.getComputedStyle(document.documentElement)
  const colors = THEME_SWATCH_KEYS.map((key) =>
    normalizeColor(style.getPropertyValue(`--vt-color-${key}`).trim())
  ).filter((color): color is string => Boolean(color))
  if (colors.length < THEME_SWATCH_KEYS.length) return undefined
  return [colors.slice(0, 3), colors.slice(3)]
}

/* ---------- 颜色状态（受控 / 非受控） ---------- */
const isControlled = computed(() => props.modelValue !== undefined)

const [color, setColor] = useControllableState<string>({
  prop: () => props.modelValue,
  defaultProp: DEFAULT_HEX,
  onChange: (next) => emit('update:modelValue', next)
})

const hsv = ref<Hsva>(parseColorToHsva(color.value, DEFAULT_HSVA))
/** 最近一次内部提交的 HSVA：受控回写同色 hex 时恢复色相，避免无彩色把 hue 归零 */
let pending: Hsva | null = null

watch(color, (next) => {
  const normalized = next ? normalizeColor(next) : undefined
  if (pending && normalized === hsvaToHex(pending)) {
    hsv.value = pending
  } else {
    hsv.value = parseColorToHsva(next, DEFAULT_HSVA)
  }
  pending = null
})

/** 统一的颜色提交入口：规范化 HSVA → 大写 hex → 受控 / 非受控更新 */
function commit(next: Hsva): void {
  const normalized: Hsva = {
    h: ((next.h % 360) + 360) % 360,
    s: clamp(next.s, 0, 1),
    v: clamp(next.v, 0, 1),
    a: clamp(next.a, 0, 1)
  }
  pending = normalized
  if (!isControlled.value) hsv.value = normalized
  setColor(hsvaToHex(normalized))
}

const rgbColor = computed(() => hsvToRgb(hsv.value))
const hslColor = computed(() => hsvToHsl(hsv.value))
const hexValue = computed(() => hsvaToHex(hsv.value))
const hslDisplay = computed(() => ({
  h: Math.round(hslColor.value.h),
  s: Math.round(hslColor.value.s * 100),
  l: Math.round(hslColor.value.l * 100)
}))
const hueValue = computed(() => Math.round(hsv.value.h))
const alphaValue = computed(() => Math.round(hsv.value.a * 100))
const saturationPercent = computed(() => Math.round(hsv.value.s * 100))
const canvasValueText = computed(
  () => `饱和度 ${Math.round(hsv.value.s * 100)}%，明度 ${Math.round(hsv.value.v * 100)}%`
)

/* ---------- 模式切换 ---------- */
const availableModes = computed<ColorMode[]>(() => {
  const source = props.modes ?? []
  const valid = source.filter((m, index) => COLOR_MODES.includes(m) && source.indexOf(m) === index)
  return valid.length > 0 ? valid : [...COLOR_MODES]
})

const modeRef = ref<ColorMode>(props.mode)
watch(
  () => props.mode,
  (next) => {
    if (next) modeRef.value = next
  }
)

const currentMode = computed<ColorMode>(() =>
  availableModes.value.includes(modeRef.value) ? modeRef.value : availableModes.value[0]!
)

const modeButtonLabel = computed(() => `切换颜色模式（当前 ${currentMode.value.toUpperCase()}）`)

function cycleMode(): void {
  if (props.disabled) return
  const list = availableModes.value
  const index = list.indexOf(currentMode.value)
  const next = list[(index + 1) % list.length]!
  modeRef.value = next
  emit('update:mode', next)
}

/* ---------- 面板拖动 / 键盘 ---------- */
const canvasRef = ref<HTMLDivElement | null>(null)
let dragging = false

function clientPoint(event: Event): { x: number; y: number } | undefined {
  if ('touches' in event || 'changedTouches' in event) {
    const touch = (event as TouchEvent).touches[0] ?? (event as TouchEvent).changedTouches[0]
    return touch ? { x: touch.clientX, y: touch.clientY } : undefined
  }
  const mouse = event as MouseEvent
  return typeof mouse.clientX === 'number' && typeof mouse.clientY === 'number'
    ? { x: mouse.clientX, y: mouse.clientY }
    : undefined
}

function updateCanvasFromEvent(event: Event): void {
  if (props.disabled) return
  const el = canvasRef.value
  const point = clientPoint(event)
  if (!el || !point) return
  const rect = el.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  commit({
    ...hsv.value,
    s: clamp((point.x - rect.left) / rect.width, 0, 1),
    v: 1 - clamp((point.y - rect.top) / rect.height, 0, 1)
  })
}

function removeWindowListeners(): void {
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onCanvasDrag)
  window.removeEventListener('mousemove', onCanvasDrag)
  window.removeEventListener('touchmove', onCanvasDrag)
  window.removeEventListener('pointerup', onCanvasDragEnd)
  window.removeEventListener('pointercancel', onCanvasDragEnd)
  window.removeEventListener('mouseup', onCanvasDragEnd)
  window.removeEventListener('touchend', onCanvasDragEnd)
  window.removeEventListener('touchcancel', onCanvasDragEnd)
}

function onCanvasDrag(event: Event): void {
  if (!dragging) return
  updateCanvasFromEvent(event)
}

function onCanvasDragEnd(): void {
  dragging = false
  removeWindowListeners()
}

function onCanvasPointerDown(event: Event): void {
  if (props.disabled) return
  if (event.type !== 'touchstart') event.preventDefault()
  dragging = true
  updateCanvasFromEvent(event)
  if (typeof window === 'undefined') return
  window.addEventListener('pointermove', onCanvasDrag)
  window.addEventListener('mousemove', onCanvasDrag)
  window.addEventListener('touchmove', onCanvasDrag, { passive: true })
  window.addEventListener('pointerup', onCanvasDragEnd)
  window.addEventListener('pointercancel', onCanvasDragEnd)
  window.addEventListener('mouseup', onCanvasDragEnd)
  window.addEventListener('touchend', onCanvasDragEnd)
  window.addEventListener('touchcancel', onCanvasDragEnd)
}

function onCanvasKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  const step = event.shiftKey ? 0.1 : 0.01
  let { s, v } = hsv.value
  let handled = true
  switch (event.key) {
    case 'ArrowLeft':
      s = clamp(s - step, 0, 1)
      break
    case 'ArrowRight':
      s = clamp(s + step, 0, 1)
      break
    case 'ArrowUp':
      v = clamp(v + step, 0, 1)
      break
    case 'ArrowDown':
      v = clamp(v - step, 0, 1)
      break
    default:
      handled = false
  }
  if (!handled) return
  event.preventDefault()
  commit({ ...hsv.value, s, v })
}

onBeforeUnmount(removeWindowListeners)

/* ---------- 滑杆 / 文本输入 ---------- */
function onHueInput(event: Event): void {
  if (props.disabled) return
  const value = Number((event.target as HTMLInputElement).value)
  if (!Number.isFinite(value)) return
  commit({ ...hsv.value, h: clamp(value, 0, 360) })
}

function onAlphaInput(event: Event): void {
  if (props.disabled) return
  const value = Number((event.target as HTMLInputElement).value)
  if (!Number.isFinite(value)) return
  commit({ ...hsv.value, a: clamp(value / 100, 0, 1) })
}

function onHexInput(event: Event): void {
  if (props.disabled) return
  const raw = (event.target as HTMLInputElement).value
  const normalized = normalizeColor(raw)
  if (!normalized) return
  commit(parseColorToHsva(normalized, hsv.value))
}

function onRgbInput(key: RgbKey, event: Event): void {
  if (props.disabled) return
  const value = Number((event.target as HTMLInputElement).value)
  if (!Number.isFinite(value)) return
  const nextRgb = { ...hsvToRgb(hsv.value), [key]: Math.round(clamp(value, 0, 255)) }
  const next = rgbToHsv(nextRgb)
  commit({ ...next, a: hsv.value.a })
}

function onHslInput(key: HslKey, event: Event): void {
  if (props.disabled) return
  const value = Number((event.target as HTMLInputElement).value)
  if (!Number.isFinite(value)) return
  const nextHsl = { ...hsvToHsl(hsv.value) }
  if (key === 'h') nextHsl.h = clamp(value, 0, 360)
  else if (key === 's') nextHsl.s = clamp(value, 0, 100) / 100
  else nextHsl.l = clamp(value, 0, 100) / 100
  commit(hslToHsv({ ...nextHsl, a: hsv.value.a }))
}

/* ---------- 预设色 ---------- */
const themeSwatches = ref<string[][]>(defaultSwatchRows())

onMounted(() => {
  if (!props.swatches) themeSwatches.value = readThemeSwatches() ?? defaultSwatchRows()
})

watch(
  () => props.swatches,
  (value) => {
    if (!value) themeSwatches.value = readThemeSwatches() ?? defaultSwatchRows()
  }
)

const swatchRows = computed<string[][]>(() =>
  props.swatches ? normalizeSwatchRows(props.swatches) : themeSwatches.value
)

const swatchesHeight = computed(() => convertToUnit(props.swatchesMaxHeight))

function isSwatchSelected(swatch: string): boolean {
  return hexValue.value === swatch
}

function swatchForeground(swatch: string): string | undefined {
  return getForeground(swatch)
}

function onSwatchClick(swatch: string): void {
  if (props.disabled) return
  commit(parseColorToHsva(swatch, hsv.value))
}

/* ---------- 根样式与阴影 ---------- */
const resolvedElevation = computed(() => parseElevation(props.elevation) ?? 2)

const rootStyle = computed<CSSProperties>(
  () =>
    ({
      '--vt-color-picker-elevation':
        resolvedElevation.value > 0 ? `var(--vt-elevation-${resolvedElevation.value})` : 'none',
      '--vt-color-picker-hue': String(hsv.value.h),
      '--vt-color-picker-color': hsvaToCss(hsv.value),
      '--vt-color-picker-alpha-gradient': `linear-gradient(to right, hsla(${hsv.value.h}, 100%, 50%, 0), hsla(${hsv.value.h}, 100%, 50%, 1))`
    }) as CSSProperties
)
</script>

<template>
  <div
    v-bind="$attrs"
    class="vt-color-picker"
    data-vt-part="color-picker"
    :data-mode="currentMode"
    :data-disabled="disabled ? '' : undefined"
    :data-elevation="resolvedElevation"
    :style="rootStyle"
  >
    <div
      v-if="!hideCanvas"
      ref="canvasRef"
      class="vt-color-picker__canvas"
      data-vt-part="color-picker-canvas"
      role="slider"
      :tabindex="disabled ? -1 : 0"
      aria-label="饱和度与明度"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="saturationPercent"
      :aria-valuetext="canvasValueText"
      :aria-disabled="disabled ? 'true' : undefined"
      @pointerdown="onCanvasPointerDown"
      @mousedown="onCanvasPointerDown"
      @touchstart.passive="onCanvasPointerDown"
      @keydown="onCanvasKeydown"
    >
      <span
        class="vt-color-picker__dot"
        data-vt-part="color-picker-dot"
        :style="{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }"
      />
    </div>

    <div class="vt-color-picker__controls" data-vt-part="color-picker-controls">
      <div class="vt-color-picker__preview" data-vt-part="color-picker-preview">
        <span class="vt-color-picker__preview-dot" aria-hidden="true">
          <span class="vt-color-picker__preview-fill" />
        </span>
        <div class="vt-color-picker__sliders">
          <div class="vt-color-picker__slider" data-vt-part="color-picker-hue">
            <input
              class="vt-color-picker__range vt-color-picker__range--hue"
              data-vt-part="color-picker-hue-input"
              type="range"
              min="0"
              max="360"
              step="1"
              :value="hueValue"
              :disabled="disabled"
              aria-label="色相"
              @input="onHueInput"
            />
          </div>
          <div v-if="!hideAlpha" class="vt-color-picker__slider" data-vt-part="color-picker-alpha">
            <input
              class="vt-color-picker__range vt-color-picker__range--alpha"
              data-vt-part="color-picker-alpha-input"
              type="range"
              min="0"
              max="100"
              step="1"
              :value="alphaValue"
              :disabled="disabled"
              aria-label="不透明度"
              @input="onAlphaInput"
            />
          </div>
        </div>
      </div>

      <div v-if="!hideInputs" class="vt-color-picker__edit" data-vt-part="color-picker-edit">
        <template v-if="currentMode === 'hex'">
          <label class="vt-color-picker__field" data-vt-part="color-picker-field">
            <input
              class="vt-color-picker__input"
              data-vt-part="color-picker-input"
              data-channel="hex"
              type="text"
              spellcheck="false"
              :value="hexValue"
              :disabled="disabled"
              aria-label="HEX"
              @input="onHexInput"
            />
            <span class="vt-color-picker__input-label">HEX</span>
          </label>
        </template>

        <template v-else-if="currentMode === 'rgb'">
          <label
            v-for="channel in RGB_CHANNELS"
            :key="channel.key"
            class="vt-color-picker__field"
            data-vt-part="color-picker-field"
          >
            <input
              class="vt-color-picker__input"
              data-vt-part="color-picker-input"
              :data-channel="channel.key"
              type="number"
              min="0"
              max="255"
              step="1"
              :value="rgbColor[channel.key]"
              :disabled="disabled"
              :aria-label="channel.label"
              @input="onRgbInput(channel.key, $event)"
            />
            <span class="vt-color-picker__input-label">{{ channel.label }}</span>
          </label>
        </template>

        <template v-else>
          <label
            v-for="channel in HSL_CHANNELS"
            :key="channel.key"
            class="vt-color-picker__field"
            data-vt-part="color-picker-field"
          >
            <input
              class="vt-color-picker__input"
              data-vt-part="color-picker-input"
              :data-channel="channel.key"
              type="number"
              :min="channel.min"
              :max="channel.max"
              step="1"
              :value="hslDisplay[channel.key]"
              :disabled="disabled"
              :aria-label="channel.label"
              @input="onHslInput(channel.key, $event)"
            />
            <span class="vt-color-picker__input-label">{{ channel.label }}</span>
          </label>
        </template>

        <button
          v-if="availableModes.length > 1"
          type="button"
          class="vt-color-picker__mode"
          data-vt-part="color-picker-mode"
          :disabled="disabled"
          :aria-label="modeButtonLabel"
          :title="modeButtonLabel"
          @click="cycleMode"
        >
          {{ currentMode.toUpperCase() }}
        </button>
      </div>
    </div>

    <div
      v-if="showSwatches && swatchRows.length > 0"
      class="vt-color-picker__swatches"
      data-vt-part="color-picker-swatches"
      role="group"
      aria-label="预设颜色"
      :style="{ maxHeight: swatchesHeight }"
    >
      <div
        v-for="(row, rowIndex) in swatchRows"
        :key="rowIndex"
        class="vt-color-picker__swatch-row"
      >
        <button
          v-for="(swatch, swatchIndex) in row"
          :key="`${rowIndex}-${swatchIndex}-${swatch}`"
          type="button"
          class="vt-color-picker__swatch"
          data-vt-part="color-picker-swatch"
          :data-color="swatch"
          :data-selected="isSwatchSelected(swatch) ? '' : undefined"
          :aria-pressed="isSwatchSelected(swatch) ? 'true' : 'false'"
          :aria-label="`选择颜色 ${swatch}`"
          :disabled="disabled"
          @click="onSwatchClick(swatch)"
        >
          <span class="vt-color-picker__swatch-color" :style="{ backgroundColor: swatch }">
            <VtIcon
              v-if="isSwatchSelected(swatch)"
              :icon="defaultIcons.complete"
              size="12"
              :color="swatchForeground(swatch)"
            />
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
