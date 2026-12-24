<script setup lang="ts">
/**
 * VtWindow —— 窗口切换容器（对齐 Vuetify 3.6.13 VWindow 常用子集）。
 *
 * 通过 WindowContext 向 VtWindowItem 提供分组选择与过渡名：
 *   - v-model 受控 / 非受控（mandatory 默认 'force'，挂载后自动选中首个可用项）
 *   - direction 决定默认过渡轴向：horizontal → vt-window-x-transition，
 *     vertical → vt-window-y-transition；反向切换使用 *-reverse-transition
 *   - transition 传 Vuetify 名（如 v-window-x-transition / v-fade-transition）
 *     会自动映射为皮肤已有的 vt-* 过渡类；传 false 关闭全部子项过渡
 *   - next() / prev() 切换（continuous 控制是否首尾循环），暴露给父组件
 *   - touch：水平左右滑动 / 垂直上下滑动切换（默认启用，false 关闭），
 *     reverse / RTL 时方向对调
 *
 * DOM 钩子：data-vt-part="window" / window-container，data-direction / data-reverse /
 * data-touch / data-transition。样式与过渡类见 styles/tabs.css。
 */
import { computed, provide, ref, watch } from 'vue'
import type { InjectionKey } from 'vue'
import { useConfig, useGroup, type GroupContext } from '@vuetique/core'
import {
  WindowKey,
  toSkinTransition,
  type WindowContext,
  type WindowDirection
} from './tabsContext'

defineOptions({ name: 'VtWindow', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model），对应 VtWindowItem 的 value */
    modelValue?: string | number
    /** 切换方向，决定默认过渡轴向，默认 horizontal */
    direction?: WindowDirection
    /** 过渡名（Vuetify 名或皮肤 vt-* 名）；false 关闭过渡 */
    transition?: boolean | string
    /** 反转切换方向（影响默认过渡的 -reverse 与触摸方向） */
    reverse?: boolean
    /** 是否启用触摸滑动切换，默认 true */
    touch?: boolean
    /** 所有子项在首次渲染后保留内容（display:none），默认 false（惰性渲染） */
    eager?: boolean
    /** 到达首尾时是否循环切换，默认 false */
    continuous?: boolean
    /** 始终保留一项；'force'（默认）挂载后自动选中首个可用项 */
    mandatory?: boolean | 'force'
    /** 选中项附加的类名（皮肤自身用 data-state="active" 表达激活态） */
    selectedClass?: string
  }>(),
  {
    modelValue: undefined,
    direction: 'horizontal',
    transition: undefined,
    reverse: false,
    touch: true,
    eager: false,
    continuous: false,
    mandatory: 'force',
    selectedClass: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const WindowGroupKey: InjectionKey<GroupContext> = Symbol('vt-window-group')
const group = useGroup(props, WindowGroupKey, (value) => emit('update:modelValue', value))

const config = useConfig()
const isRtl = computed(() => config.value.dir === 'rtl')
const isRtlReverse = computed(() => (isRtl.value ? !props.reverse : props.reverse))

/** 最近一次切换是否反向（Vuetify VWindow 的 activeIndex watch 规则） */
const isReversed = ref(false)

const activeIndex = computed(() => {
  const ids = group.selectedIds.value
  if (!ids.length) return -1
  return group.items.value.findIndex((item) => item.id === ids[0])
})

watch(activeIndex, (newVal, oldVal) => {
  const itemsLength = group.items.value.length
  const lastIndex = itemsLength - 1
  if (itemsLength <= 2) {
    isReversed.value = newVal < oldVal
  } else if (newVal === lastIndex && oldVal === 0) {
    isReversed.value = true
  } else if (newVal === 0 && oldVal === lastIndex) {
    isReversed.value = false
  } else {
    isReversed.value = newVal < oldVal
  }
})

const transitionName = computed<string | false>(() => {
  if (props.transition === false) return false
  if (typeof props.transition === 'string' && props.transition.trim()) {
    return toSkinTransition(props.transition.trim())
  }
  const axis = props.direction === 'vertical' ? 'y' : 'x'
  const reverse = isRtlReverse.value ? !isReversed.value : isReversed.value
  return `vt-window-${axis}${reverse ? '-reverse' : ''}-transition`
})

provide(WindowKey, {
  ...group,
  direction: computed(() => props.direction),
  transitionName,
  eager: computed(() => props.eager)
} satisfies WindowContext)

const canMoveBack = computed(() => props.continuous || activeIndex.value !== 0)
const canMoveForward = computed(
  () => props.continuous || activeIndex.value !== group.items.value.length - 1
)

function prev() {
  if (canMoveBack.value) group.prev()
}

function next() {
  if (canMoveForward.value) group.next()
}

defineExpose({ next, prev })

/* ---------- 触摸滑动 ---------- */

const touchStart = ref<{ x: number; y: number } | null>(null)

function getTouchPoint(event: TouchEvent): { x: number; y: number } | null {
  const touch =
    (event.changedTouches && event.changedTouches[0]) || (event.touches && event.touches[0])
  if (!touch) return null
  return { x: touch.clientX, y: touch.clientY }
}

function onTouchStart(event: TouchEvent) {
  if (props.touch === false) return
  touchStart.value = getTouchPoint(event)
}

function onTouchEnd(event: TouchEvent) {
  if (props.touch === false) {
    touchStart.value = null
    return
  }
  const start = touchStart.value
  touchStart.value = null
  if (!start) return
  const end = getTouchPoint(event)
  if (!end) return

  const dx = end.x - start.x
  const dy = end.y - start.y
  const minDistance = 16
  const dirRatio = 0.5

  if (props.direction === 'vertical') {
    if (Math.abs(dx) < dirRatio * Math.abs(dy) && Math.abs(dy) >= minDistance) {
      if (dy < 0) isRtlReverse.value ? prev() : next()
      else isRtlReverse.value ? next() : prev()
    }
    return
  }

  if (Math.abs(dy) < dirRatio * Math.abs(dx) && Math.abs(dx) >= minDistance) {
    if (dx < 0) isRtlReverse.value ? prev() : next()
    else isRtlReverse.value ? next() : prev()
  }
}
</script>

<template>
  <div
    v-bind="$attrs"
    class="vt-window"
    data-vt-part="window"
    :data-direction="direction"
    :data-reverse="reverse ? '' : undefined"
    :data-touch="touch ? 'true' : 'false'"
    :data-transition="transitionName === false ? 'none' : transitionName"
    @touchstart.passive="onTouchStart"
    @touchend="onTouchEnd"
  >
    <div class="vt-window__container" data-vt-part="window-container">
      <slot :group="group" />
    </div>
  </div>
</template>
