<script setup lang="ts">
/**
 * VtRating —— Vuetify 语义评分控件：length / color / active-color / density / size /
 * half-increments / hover / clearable / readonly / disabled / item 插槽。
 *
 * 无头 RatingRoot 负责状态、键盘与 ARIA；这里只把 Vuetify 词汇翻译成图标与配色：
 * 填充档用 fullIcon + activeColor（缺省同 color），空档用 emptyIcon + color。
 */
import { computed, useAttrs } from 'vue'
import { RatingRoot } from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { defaultIcons } from '../icons'

defineOptions({ name: 'VtRating', inheritAttrs: false })

type RatingSize = 'x-small' | 'small' | 'default' | 'large' | 'x-large' | number | string

const props = withDefaults(
  defineProps<{
    /** 受控评分（v-model）；不传则为非受控 */
    modelValue?: number | string
    /** 档位数（星数） */
    length?: number | string
    /** 空档颜色：语义色名或 CSS 颜色；填充档缺省同色 */
    color?: string
    /** 填充档颜色；不传则与 color 相同 */
    activeColor?: string
    /** 密度：决定档位间距 */
    density?: 'default' | 'comfortable' | 'compact'
    /** 图标尺寸：档位或数字（px） */
    size?: RatingSize
    /** 半星档位：每颗星拆成左半 / 右半两档 */
    halfIncrements?: boolean
    /** hover 预览：鼠标悬停时预览目标分值 */
    hover?: boolean
    /** 再次点击当前分值归零 */
    clearable?: boolean
    /** 只读：不可交互 */
    readonly?: boolean
    /** 禁用 */
    disabled?: boolean
    /** 表单字段名：传入后渲染隐藏 radio 参与原生表单提交 */
    name?: string
    /** 每颗星的说明文字 */
    itemLabels?: string[]
    /** 说明文字位置：上方或下方 */
    itemLabelPosition?: 'top' | 'bottom'
    /** 空档图标（Iconify 名） */
    emptyIcon?: string
    /** 填充档图标（Iconify 名） */
    fullIcon?: string
    /** 每档的可访问名称模板（{0}=分值，{1}=总档数）；默认取 locale */
    itemAriaLabel?: string
  }>(),
  {
    modelValue: undefined,
    length: 5,
    color: undefined,
    activeColor: undefined,
    density: 'default',
    size: 'default',
    halfIncrements: false,
    hover: false,
    clearable: false,
    readonly: false,
    disabled: false,
    name: undefined,
    itemLabels: undefined,
    itemLabelPosition: 'top',
    emptyIcon: defaultIcons.ratingEmpty,
    fullIcon: defaultIcons.ratingFull,
    itemAriaLabel: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: number | string]
}>()

const attrs = useAttrs()

const rootAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})

const semanticColors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
const semanticColor = computed(() =>
  props.color && semanticColors.includes(props.color) ? props.color : undefined
)

/** 内核交给皮肤的档位状态 */
interface RatingItemScope {
  isFilled: boolean
  isHovered: boolean
  isHovering: boolean
  value: number
  index: number
  rating: number
}

/** 填充档显示 fullIcon，空档显示 emptyIcon；hover 预览时按预览结果取图标 */
function iconOf(scope: RatingItemScope): string {
  const full = scope.isHovering ? scope.isHovered : scope.isFilled
  return full ? props.fullIcon : props.emptyIcon
}

/** 填充 / 预览中的档位用 activeColor（缺省同 color），空档用 color */
function colorOf(scope: RatingItemScope): string | undefined {
  if (scope.isFilled || scope.isHovered) return props.activeColor ?? props.color
  return props.color
}

/** item 插槽作用域（对齐 Vuetify：isFilled / isHovered / icon / color / props / value / index / rating） */
function itemSlotProps(scope: RatingItemScope) {
  const icon = iconOf(scope)
  const color = colorOf(scope)
  return {
    isFilled: scope.isFilled,
    isHovered: scope.isHovered,
    icon,
    color,
    props: {
      color,
      density: props.density,
      disabled: props.disabled,
      icon,
      size: props.size
    },
    value: scope.value,
    index: scope.index,
    rating: scope.rating
  }
}

/** Vuetify：数字 size 只设按钮宽高（图标仍 1.5em=22.5px）；关键字按 默认主题按钮覆盖表 */
const numericSize = computed(() => {
  if (typeof props.size === 'number') return Number.isFinite(props.size) ? props.size : null
  return /^\d+(\.\d+)?$/.test(props.size.trim()) ? Number(props.size.trim()) : null
})

const iconSize = computed(() => {
  if (numericSize.value !== null) return 'default'
  if (props.size === 'x-small') return '16.5px'
  if (props.size === 'small') return '20px'
  if (props.size === 'large') return '28px'
  if (props.size === 'x-large') return '35px'
  if (props.size === 'default' && props.density === 'default') return '22px'
  return 'default'
})

const rootStyle = computed(() =>
  numericSize.value !== null ? { '--vt-rating-item-size': `${numericSize.value}px` } : undefined
)
</script>

<template>
  <RatingRoot
    v-bind="rootAttrs"
    :class="['vt-rating', attrs.class]"
    :style="[attrs.style, rootStyle]"
    :model-value="modelValue"
    :length="length"
    :half-increments="halfIncrements"
    :hover="hover"
    :clearable="clearable"
    :readonly="readonly"
    :disabled="disabled"
    :name="name"
    :item-labels="itemLabels"
    :item-label-position="itemLabelPosition"
    :item-aria-label="itemAriaLabel"
    :data-density="density"
    :data-size="String(size)"
    :data-color="semanticColor"
    :data-hover="hover ? '' : undefined"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #item="scope">
      <slot v-if="$slots.item" name="item" v-bind="itemSlotProps(scope)" />
      <VtIcon v-else :icon="iconOf(scope)" :color="colorOf(scope)" :size="iconSize" />
    </template>

    <!-- 没有 item-label 插槽时不要传下去，否则内核会以为每颗星都要渲染说明文字 -->
    <template v-if="$slots['item-label']" #item-label="scope">
      <slot name="item-label" v-bind="scope" />
    </template>
  </RatingRoot>
</template>
