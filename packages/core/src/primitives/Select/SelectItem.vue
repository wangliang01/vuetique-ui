<script setup lang="ts">
/**
 * SelectItem —— 无头选项（role="option"）
 *
 * 挂载时向 Collection 注册，字段用 getter 惰性读取 props（运行时切换 disabled 立即生效）；
 * 注册项的身份是 useVtId 生成的 id，不依赖 value（重复 value 不会互相误删）。
 * 输出 data-state（checked/unchecked）/ data-highlighted / data-disabled / aria-* 钩子。
 *
 * mousedown 阻止默认行为：点选项时输入框不失焦，搜索词不会被清掉（与 Vuetify 一致）。
 */
import { computed, onBeforeUnmount, onMounted, ref, type ComponentPublicInstance } from 'vue'
import Primitive from '../../internal/Primitive.vue'
import { useVtId } from '../../internal/useId'
import { useSelectContext } from './context'

defineOptions({ name: 'SelectItem', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 选中时提交的值 */
    value: string
    /** typeahead 匹配用的文本（不传则用 value 匹配） */
    textValue?: string
    disabled?: boolean
    /** 把属性合并到唯一子元素上，而不是渲染自己的 <div> */
    asChild?: boolean
    /** 渲染的标签，默认 div */
    as?: string
  }>(),
  { disabled: false, asChild: false, as: 'div' }
)

const context = useSelectContext()
const id = useVtId('vt-select-item')
const primitiveRef = ref<ComponentPublicInstance | null>(null)

const isSelected = computed(() =>
  context.multiple.value
    ? Array.isArray(context.value.value) && context.value.value.includes(props.value)
    : context.value.value === props.value
)
const isHighlighted = computed(() => context.highlightedId.value === id)

function getElement(): HTMLElement | null {
  const el = primitiveRef.value?.$el
  return el instanceof HTMLElement ? el : null
}

let unregister: (() => void) | null = null

onMounted(() => {
  unregister = context.collection.register({
    id,
    getValue: () => props.value,
    getTextValue: () => props.textValue ?? props.value,
    getDisabled: () => props.disabled,
    getElement
  })
})

onBeforeUnmount(() => {
  unregister?.()
  unregister = null
  if (context.highlightedId.value === id) context.setHighlighted(null)
})

function handleClick() {
  if (props.disabled) return
  context.selectValue(props.value)
}

function handlePointerMove() {
  if (props.disabled) return
  if (context.highlightedId.value !== id) context.setHighlighted(id)
}
</script>

<template>
  <Primitive
    ref="primitiveRef"
    v-bind="$attrs"
    :as="as"
    :as-child="asChild"
    :id="id"
    role="option"
    data-vt-part="select-item"
    :aria-selected="isSelected"
    :aria-disabled="disabled || undefined"
    :data-state="isSelected ? 'checked' : 'unchecked'"
    :data-highlighted="isHighlighted ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    @click="handleClick"
    @mousedown.prevent
    @pointermove="handlePointerMove"
  >
    <slot :selected="isSelected" :highlighted="isHighlighted" />
  </Primitive>
</template>
