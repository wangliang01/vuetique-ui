<script setup lang="ts">
// VtCarousel：对齐 Vuetify 3.6.13 VCarousel（VWindow 的轮播子集）。
// 覆盖 管理后台模板用法：v-model、cycle + interval、continuous、height、show-arrows（'always' | 'hover' | false）、
// hide-delimiters、hide-delimiter-background、delimiter-icon、progress、reverse、touch；
// 箭头与指示点使用皮肤 VtBtn / VtIcon（defaultIcons 图标名），指示点语义为 role=tablist + role=tab + aria-selected。
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  useAttrs,
  watch,
  type StyleValue,
  type VNode
} from 'vue'
import { useConfig, useGroup } from '@vuetique/core'
import VtBtn from './VtBtn.vue'
import VtIcon from './VtIcon.vue'
import VtProgressLinear from './VtProgressLinear.vue'
import { defaultIcons } from '../icons'
import { carouselContextKey, carouselGroupKey, type CarouselContext } from './carouselContext'

defineOptions({ name: 'VtCarousel', inheritAttrs: false })

/** 触摸回调收到的数据，字段命名与 Vuetify 的 touch 选项一致 */
export interface CarouselTouchData {
  originalEvent: Event
  touchstartX: number
  touchstartY: number
  touchmoveX: number
  touchmoveY: number
  touchendX: number
  touchendY: number
  offsetX: number
  offsetY: number
}

type CarouselTouchHandler = (data: CarouselTouchData) => void

/** 对齐 Vuetify `touch` 对象选项：left/right 默认翻页，start/move/end 可观测 */
export interface CarouselTouchOptions {
  left?: CarouselTouchHandler
  right?: CarouselTouchHandler
  start?: CarouselTouchHandler
  move?: CarouselTouchHandler
  end?: CarouselTouchHandler
}

const props = withDefaults(
  defineProps<{
    /** 当前激活项的值；也可按项的顺序索引（0 起） */
    modelValue?: unknown
    /** 自动轮播；默认 false（模板两处用法都显式开启） */
    cycle?: boolean
    /** 首尾是否循环；false 时在第一张 / 最后一张停住 */
    continuous?: boolean
    /** 自动轮播间隔（毫秒） */
    interval?: number | string
    /** 轮播高度（数字按 px，字符串原样输出） */
    height?: number | string
    /** 箭头显示策略：'always' 始终显示，'hover' 悬停 / 聚焦显示，false 隐藏；true 等同 'always' */
    showArrows?: boolean | 'always' | 'hover'
    /** 隐藏底部指示点 */
    hideDelimiters?: boolean
    /** 去掉指示点区域背景 */
    hideDelimiterBackground?: boolean
    /** 指示点图标：字符串图标名（'$delimiter' 取默认）或返回 VNode 的函数 */
    delimiterIcon?: string | (() => VNode)
    /** 顶部 / 底部进度条；字符串作为 VtProgressLinear 的 color */
    progress?: boolean | string
    /** 反转轮播方向（同时反转过渡与触摸方向） */
    reverse?: boolean
    /** 触摸滑动；false 关闭，true 使用默认，对象可覆盖回调 */
    touch?: boolean | CarouselTouchOptions
    /** 指示点激活色；不传用 VtBtn 默认色 */
    color?: string
    /** 箭头图标：'$prev' / '$next' 或图标名 */
    prevIcon?: string
    nextIcon?: string
    /** 箭头可访问名称 */
    prevLabel?: string
    nextLabel?: string
  }>(),
  {
    modelValue: undefined,
    cycle: false,
    continuous: true,
    interval: 6000,
    height: 500,
    showArrows: 'hover',
    hideDelimiters: false,
    hideDelimiterBackground: false,
    delimiterIcon: '$delimiter',
    progress: undefined,
    reverse: false,
    touch: undefined,
    color: undefined,
    prevIcon: '$prev',
    nextIcon: '$next',
    prevLabel: '上一张',
    nextLabel: '下一张'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const attrs = useAttrs()
const config = useConfig()

const toUnit = (value: number | string | null | undefined): string | undefined => {
  if (value == null || value === '') return undefined
  const numeric = Number(value)
  return Number.isFinite(numeric) ? `${numeric}px` : String(value)
}

// 外部 class / 属性透传到根；style 单独合并，避免覆盖 height
const rootAttrs = computed(() => {
  const { style: _style, ...rest } = attrs
  return rest
})
const rootStyle = computed<StyleValue>(() => [
  { height: toUnit(props.height) },
  attrs.style as StyleValue
])
const resolvedRole = computed(() => {
  const role = attrs.role
  return typeof role === 'string' && role ? role : 'region'
})

// ---- 项分组（复用 core useGroup：受控 / 非受控、自动索引、循环步进） ----
const groupProps = {
  get modelValue() {
    return props.modelValue
  },
  get mandatory() {
    return 'force' as const
  },
  get multiple() {
    return false
  },
  get disabled() {
    return false
  }
}
const group = useGroup(groupProps, carouselGroupKey, (value) => emit('update:modelValue', value))

const itemCount = computed(() => group.items.value.length)
const activeIndex = computed(() => {
  const id = group.selectedIds.value[0]
  if (id === undefined || id === null || id === '') return -1
  return group.items.value.findIndex((item) => item.id === id)
})
/** 空数据 / 受控值尚未匹配时按第 0 张计算边界 */
const currentIndex = computed(() => (activeIndex.value < 0 ? 0 : activeIndex.value))
const canMoveBack = computed(
  () => itemCount.value > 0 && (props.continuous || currentIndex.value !== 0)
)
const canMoveForward = computed(
  () => itemCount.value > 0 && (props.continuous || currentIndex.value !== itemCount.value - 1)
)

function prev() {
  if (!canMoveBack.value) return
  group.prev()
}
function next() {
  if (!canMoveForward.value) return
  group.next()
}

// ---- 方向与过渡 ----
const isRtl = computed(() => config.value.dir === 'rtl')
const isRtlReverse = computed(() => (isRtl.value ? !props.reverse : props.reverse))
const isReversed = ref(false)

watch(activeIndex, (newVal, oldVal) => {
  if (newVal < 0 || oldVal < 0) return
  const count = itemCount.value
  const last = count - 1
  if (count <= 2) {
    isReversed.value = newVal < oldVal
  } else if (newVal === last && oldVal === 0) {
    isReversed.value = true
  } else if (newVal === 0 && oldVal === last) {
    isReversed.value = false
  } else {
    isReversed.value = newVal < oldVal
  }
})

const transition = computed(() => {
  const reverse = isRtlReverse.value ? !isReversed.value : isReversed.value
  return `vt-carousel-x${reverse ? '-reverse' : ''}-transition`
})

const isBooted = ref(false)
const carouselContext: CarouselContext = { transition, isReversed, isBooted }
provide(carouselContextKey, carouselContext)

// ---- 自动轮播：setInterval，卸载清理；用户切换后重置计时 ----
const resolvedInterval = computed(() => {
  const numeric = Number(props.interval)
  return Number.isFinite(numeric) && numeric > 0 ? numeric : 6000
})
let timer: ReturnType<typeof setInterval> | null = null
let isMounted = false

function clearTimer() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}
function startTimer() {
  clearTimer()
  if (!isMounted || !props.cycle) return
  timer = setInterval(() => {
    next()
  }, resolvedInterval.value)
}

watch(
  () => props.cycle,
  () => startTimer()
)
watch(resolvedInterval, () => startTimer())
watch(
  activeIndex,
  () => {
    if (isMounted && props.cycle) startTimer()
  },
  { flush: 'sync' }
)

onMounted(() => {
  isMounted = true
  isBooted.value = true
  startTimer()
})
onBeforeUnmount(() => {
  isMounted = false
  clearTimer()
})

// ---- 箭头 / 指示点 ----
type ResolvedShowArrows = 'always' | 'hover' | false
const resolvedShowArrows = computed<ResolvedShowArrows>(() => {
  if (props.showArrows === false) return false
  if (props.showArrows === 'hover') return 'hover'
  return 'always'
})

function resolveIcon(value: string | undefined): string {
  if (value === '$prev') return defaultIcons.prev
  if (value === '$next') return defaultIcons.next
  if (value === '$delimiter') return defaultIcons.delimiter
  return value || defaultIcons.delimiter
}

const resolvedPrevIcon = computed(() => resolveIcon(isRtl.value ? props.nextIcon : props.prevIcon))
const resolvedNextIcon = computed(() => resolveIcon(isRtl.value ? props.prevIcon : props.nextIcon))
const delimiterIconString = computed(() => {
  if (typeof props.delimiterIcon === 'string') return resolveIcon(props.delimiterIcon)
  return defaultIcons.delimiter
})
const delimiterIconComponent = computed(() =>
  typeof props.delimiterIcon === 'function' ? props.delimiterIcon : undefined
)
const delimiterColor = computed(() => props.color || 'primary')

function delimiterAriaLabel(index: number): string {
  return `第 ${index + 1} 张，共 ${itemCount.value} 张`
}

const progressValue = computed(() => {
  const count = itemCount.value
  if (!count || activeIndex.value < 0) return 0
  return ((activeIndex.value + 1) / count) * 100
})
const progressColor = computed(() =>
  typeof props.progress === 'string' ? props.progress : undefined
)

// ---- 触摸滑动（对齐 Vuetify VWindow touch 默认行为） ----
const touchState = {
  touchstartX: 0,
  touchstartY: 0,
  touchmoveX: 0,
  touchmoveY: 0,
  touchendX: 0,
  touchendY: 0,
  offsetX: 0,
  offsetY: 0
}

function touchOptions():
  (Required<Pick<CarouselTouchOptions, 'left' | 'right'>> & CarouselTouchOptions) | null {
  if (props.touch === false) return null
  const defaults: Required<Pick<CarouselTouchOptions, 'left' | 'right'>> = {
    left: () => {
      if (isRtlReverse.value) prev()
      else next()
    },
    right: () => {
      if (isRtlReverse.value) next()
      else prev()
    }
  }
  return props.touch && typeof props.touch === 'object' ? { ...defaults, ...props.touch } : defaults
}

function touchData(originalEvent: Event): CarouselTouchData {
  return { originalEvent, ...touchState }
}

function onTouchStart(event: TouchEvent) {
  const options = touchOptions()
  const touch = event.changedTouches?.[0]
  if (!options || !touch) return
  touchState.touchstartX = touch.clientX
  touchState.touchstartY = touch.clientY
  touchState.touchmoveX = touch.clientX
  touchState.touchmoveY = touch.clientY
  touchState.touchendX = 0
  touchState.touchendY = 0
  touchState.offsetX = 0
  touchState.offsetY = 0
  options.start?.(touchData(event))
}

function onTouchMove(event: TouchEvent) {
  const options = touchOptions()
  const touch = event.changedTouches?.[0]
  if (!options || !touch) return
  touchState.touchmoveX = touch.clientX
  touchState.touchmoveY = touch.clientY
  touchState.offsetX = touchState.touchmoveX - touchState.touchstartX
  touchState.offsetY = touchState.touchmoveY - touchState.touchstartY
  options.move?.(touchData(event))
}

function onTouchEnd(event: TouchEvent) {
  const options = touchOptions()
  const touch = event.changedTouches?.[0]
  if (!options || !touch) return
  touchState.touchendX = touch.clientX
  touchState.touchendY = touch.clientY
  touchState.offsetX = touchState.touchendX - touchState.touchstartX
  touchState.offsetY = touchState.touchendY - touchState.touchstartY
  options.end?.(touchData(event))

  if (Math.abs(touchState.offsetY) < 0.5 * Math.abs(touchState.offsetX)) {
    if (touchState.touchendX < touchState.touchstartX - 16) options.left?.(touchData(event))
    else if (touchState.touchendX > touchState.touchstartX + 16) options.right?.(touchData(event))
  }
}
</script>

<template>
  <div
    v-bind="rootAttrs"
    class="vt-carousel"
    :style="rootStyle"
    data-vt-part="carousel"
    :role="resolvedRole"
    aria-roledescription="carousel"
    :data-show-arrows="resolvedShowArrows"
    :data-hide-delimiter-background="hideDelimiterBackground ? '' : undefined"
    :data-reverse="reverse ? '' : undefined"
    @touchstart.passive="onTouchStart"
    @touchmove.passive="onTouchMove"
    @touchend.passive="onTouchEnd"
  >
    <div class="vt-carousel__container" data-vt-part="carousel-container">
      <slot :group="group" />
    </div>

    <div class="vt-carousel__controls" data-vt-part="carousel-controls">
      <div
        v-if="resolvedShowArrows !== false && canMoveBack"
        class="vt-carousel__prev"
        data-vt-part="carousel-prev"
      >
        <VtBtn variant="flat" icon :aria-label="prevLabel" @click="prev">
          <VtIcon class="vt-btn__icon" :icon="resolvedPrevIcon" />
        </VtBtn>
      </div>
      <div
        v-if="resolvedShowArrows !== false && canMoveForward"
        class="vt-carousel__next"
        data-vt-part="carousel-next"
      >
        <VtBtn variant="flat" icon :aria-label="nextLabel" @click="next">
          <VtIcon class="vt-btn__icon" :icon="resolvedNextIcon" />
        </VtBtn>
      </div>
    </div>

    <div
      v-if="!hideDelimiters && itemCount > 0"
      class="vt-carousel__delimiters"
      data-vt-part="carousel-delimiters"
      role="tablist"
      aria-label="轮播指示器"
    >
      <span
        v-for="(item, index) in group.items.value"
        :key="item.id"
        class="vt-carousel__delimiter"
        data-vt-part="carousel-delimiter"
        :data-active="group.isSelected(item.id) ? '' : undefined"
        role="presentation"
      >
        <VtBtn
          :variant="group.isSelected(item.id) ? 'flat' : 'text'"
          :color="delimiterColor"
          icon
          role="tab"
          :aria-selected="group.isSelected(item.id) ? 'true' : 'false'"
          :aria-label="delimiterAriaLabel(index)"
          @click="group.select(item.id)"
        >
          <component :is="delimiterIconComponent" v-if="delimiterIconComponent" />
          <VtIcon v-else class="vt-btn__icon" :icon="delimiterIconString" />
        </VtBtn>
      </span>
    </div>

    <div v-if="progress" class="vt-carousel__progress" data-vt-part="carousel-progress">
      <VtProgressLinear :model-value="progressValue" :color="progressColor" aria-label="轮播进度" />
    </div>
  </div>
</template>
