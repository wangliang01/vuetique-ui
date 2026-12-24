<script setup lang="ts">
/**
 * RatingRoot —— 无头评分控件（role="radiogroup"，0 行视觉 CSS）
 *
 * 职责：受控 / 非受控 v-model、length 与 half-increments 的档位换算、hover 预览、
 * 选中语义（clearable 再次点击归零）、只读 / 禁用、键盘（方向键移动并选中）、
 * 原生表单（隐藏 radio 参与提交）、输出 data-vt-part / data-state 钩子。
 * 长什么样由皮肤决定：内核只通过 item 插槽把「这一档的状态」交给皮肤渲染。
 *
 * 不支持 asChild：评分是「组 → 星 → 档」的多层固定结构，属性合并到外部元素上会丢掉其余星。
 */
import {
  computed,
  nextTick,
  ref,
  useAttrs,
  useSlots,
  watch,
  type ComponentPublicInstance
} from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useControllableState } from '../../internal/useControllableState'
import { useConfig, defaultLocale } from '../../config'

defineOptions({ name: 'RatingRoot', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控评分（v-model）。不传则为非受控 */
    modelValue?: number | string
    /** 非受控模式的初始评分 */
    defaultValue?: number
    /** 档位数（星数） */
    length?: number | string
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
    /** 每档的可访问名称模板（{0}=分值，{1}=总档数）；默认取 locale */
    itemAriaLabel?: string
    /** 每颗星的说明文字 */
    itemLabels?: string[]
    /** 说明文字位置：上方或下方 */
    itemLabelPosition?: 'top' | 'bottom'
    /** 渲染的标签，默认 div */
    as?: string
  }>(),
  {
    // 显式写 undefined：modelValue 未传时必须是非受控
    modelValue: undefined,
    defaultValue: 0,
    length: 5,
    halfIncrements: false,
    hover: false,
    clearable: false,
    readonly: false,
    disabled: false,
    name: undefined,
    itemAriaLabel: undefined,
    itemLabels: undefined,
    itemLabelPosition: 'top',
    as: 'div'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: number | string]
}>()

const attrs = useAttrs()
const slots = useSlots()
const config = useConfig()

const [model, setModel] = useControllableState<number | string>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next)
})

/** 档位数（length 允许字符串数字） */
const total = computed(() => {
  const value = Math.floor(Number(props.length))
  return Number.isFinite(value) && value > 0 ? value : 0
})

/** 可选分值：half-increments 时每颗星拆成 [n-0.5, n] */
const increments = computed(() => {
  const list: number[] = []
  for (let i = 1; i <= total.value; i++) {
    if (props.halfIncrements) list.push(i - 0.5)
    list.push(i)
  }
  return list
})

/** 归一化后的当前评分（对齐 Vuetify：clamp(parseFloat(model), 0, length)） */
const rating = computed(() => {
  const parsed = parseFloat(String(model.value))
  if (!Number.isFinite(parsed)) return 0
  return Math.min(Math.max(parsed, 0), total.value)
})

/** hover 预览的分值；-1 表示没有预览 */
const hoverIndex = ref(-1)
const isHovering = computed(() => props.hover && hoverIndex.value > -1)

function isFilled(value: number): boolean {
  return rating.value >= value
}

function isHovered(value: number): boolean {
  return hoverIndex.value >= value
}

function isChecked(value: number): boolean {
  return rating.value === value
}

/** 选中项是唯一的 Tab 入口；没有选中项时第一档是入口 */
const checkedValue = computed(() => increments.value.find((value) => value === rating.value))

function tabIndexFor(value: number): number {
  if (props.disabled) return -1
  if (value === checkedValue.value) return 0
  if (checkedValue.value === undefined && value === increments.value[0]) return 0
  return -1
}

/** 键盘路径：直接选中目标档（clearable 只作用于点击，键盘移动不应把评分清零） */
function select(value: number): void {
  if (props.disabled || props.readonly) return
  setModel(value)
}

/** 点击路径：再次点击当前分值时按 clearable 归零（对齐 Vuetify） */
function pick(value: number): void {
  if (props.disabled || props.readonly) return
  setModel(rating.value === value && props.clearable ? 0 : value)
}

function setHover(value: number): void {
  if (!props.hover || props.disabled || props.readonly) return
  hoverIndex.value = value
}

function clearHover(): void {
  hoverIndex.value = -1
}

// 可选档位集合（total 或 halfIncrements 任一变化都会重新生成）；档位变化后旧的 hover 预览
// 可能指向已不存在的档位，剩下的星会被误判为预览态，必须复位。
watch(increments, clearHover)

const primitiveRef = ref<ComponentPublicInstance | null>(null)

function rootElement(): HTMLElement | null {
  const element = primitiveRef.value?.$el
  return element instanceof HTMLElement ? element : null
}

/** 把 DOM 焦点移到目标档（方向键移动后焦点要跟着走） */
function focusValue(value: number): void {
  nextTick(() => {
    const target = rootElement()?.querySelector<HTMLElement>(
      `[data-vt-part="rating-button"][data-value="${value}"]`
    )
    target?.focus()
  })
}

function move(from: number, direction: 1 | -1): void {
  const list = increments.value
  const index = list.indexOf(from)
  if (index === -1) return
  const next = list[Math.min(Math.max(index + direction, 0), list.length - 1)]
  if (next === undefined || next === from) return
  select(next)
  focusValue(next)
}

function handleKeydown(event: KeyboardEvent, value: number): void {
  if (props.disabled || props.readonly) return
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowUp':
      event.preventDefault()
      move(value, 1)
      break
    case 'ArrowLeft':
    case 'ArrowDown':
      event.preventDefault()
      move(value, -1)
      break
    case 'Home': {
      event.preventDefault()
      const first = increments.value[0]
      if (first !== undefined) {
        select(first)
        focusValue(first)
      }
      break
    }
    case 'End': {
      event.preventDefault()
      const last = increments.value[increments.value.length - 1]
      if (last !== undefined) {
        select(last)
        focusValue(last)
      }
      break
    }
  }
}

/** 组（radiogroup）的可访问名称：外部 aria-* 优先，否则用 locale 文案 */
const groupAriaLabel = computed(() => {
  if (attrs['aria-labelledby']) return undefined
  return (
    (attrs['aria-label'] as string | undefined) ??
    config.value.locale.ratingAriaLabel ??
    defaultLocale.ratingAriaLabel
  )
})

function itemAriaLabel(value: number): string {
  const template =
    props.itemAriaLabel ??
    config.value.locale.ratingItemAriaLabel ??
    defaultLocale.ratingItemAriaLabel
  return template.replace('{0}', String(value)).replace('{1}', String(total.value))
}

/** 每颗星拆成的档位（半星模式下是左半 + 右半两档） */
function cellsOf(star: number): { value: number; half: boolean; index: number }[] {
  if (!props.halfIncrements) return [{ value: star, half: false, index: star - 1 }]
  return [
    { value: star - 0.5, half: true, index: (star - 1) * 2 },
    { value: star, half: false, index: (star - 1) * 2 + 1 }
  ]
}

const hasLabels = computed(() => Boolean(props.itemLabels?.length) || Boolean(slots['item-label']))

function labelOf(index: number): string | undefined {
  return props.itemLabels?.[index]
}

/** 交给皮肤渲染的档位状态 */
function itemScope(value: number, index: number) {
  return {
    isFilled: isFilled(value),
    isHovered: isHovered(value),
    isHovering: isHovering.value,
    value,
    index,
    rating: rating.value
  }
}
</script>

<template>
  <Primitive
    ref="primitiveRef"
    v-bind="$attrs"
    :as="as"
    role="radiogroup"
    data-vt-part="rating-root"
    :aria-label="groupAriaLabel"
    :aria-readonly="readonly || undefined"
    :aria-disabled="disabled || undefined"
    :data-readonly="readonly ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :data-half-increments="halfIncrements ? '' : undefined"
  >
    <div v-for="star in total" :key="star" data-vt-part="rating-wrapper">
      <span v-if="hasLabels && itemLabelPosition === 'top'" data-vt-part="rating-label">
        <slot name="item-label" :value="star" :index="star - 1" :label="labelOf(star - 1)">
          {{ labelOf(star - 1) ?? '\u00A0' }}
        </slot>
      </span>

      <div data-vt-part="rating-item">
        <template v-for="cell in cellsOf(star)" :key="cell.value">
          <button
            type="button"
            role="radio"
            data-vt-part="rating-button"
            :data-half="cell.half ? '' : undefined"
            :data-value="cell.value"
            :data-state="isChecked(cell.value) ? 'checked' : 'unchecked'"
            :data-disabled="disabled ? '' : undefined"
            :aria-checked="isChecked(cell.value)"
            :aria-label="itemAriaLabel(cell.value)"
            :aria-disabled="disabled || undefined"
            :disabled="disabled || undefined"
            :tabindex="tabIndexFor(cell.value)"
            @click="pick(cell.value)"
            @mouseenter="setHover(cell.value)"
            @mouseleave="clearHover"
            @keydown="handleKeydown($event, cell.value)"
          >
            <slot name="item" v-bind="itemScope(cell.value, cell.index)" />
          </button>

          <!-- 原生表单：隐藏 radio 跟随选中态，未选中时该组不提交 -->
          <input
            v-if="name"
            type="radio"
            :name="name"
            :value="cell.value"
            :checked="isChecked(cell.value)"
            :disabled="disabled || undefined"
            tabindex="-1"
            aria-hidden="true"
            style="
              position: absolute;
              width: 1px;
              height: 1px;
              margin: -1px;
              padding: 0;
              overflow: hidden;
              clip: rect(0 0 0 0);
              white-space: nowrap;
              border: 0;
            "
          />
        </template>
      </div>

      <span v-if="hasLabels && itemLabelPosition === 'bottom'" data-vt-part="rating-label">
        <slot name="item-label" :value="star" :index="star - 1" :label="labelOf(star - 1)">
          {{ labelOf(star - 1) ?? '\u00A0' }}
        </slot>
      </span>
    </div>
  </Primitive>
</template>
