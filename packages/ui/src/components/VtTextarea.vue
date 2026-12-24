<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useSlots,
  watch,
  type CSSProperties
} from 'vue'
import { useControllableState } from '@vuetique/core'
import VtTextField from './VtTextField.vue'
import type { TextareaProps } from './types'

defineOptions({ name: 'VtTextarea', inheritAttrs: false })

const props = withDefaults(defineProps<TextareaProps>(), {
  defaultValue: null,
  disabled: undefined,
  error: undefined,
  hideDetails: undefined,
  required: undefined,
  variant: 'outlined',
  density: 'comfortable',
  color: 'primary',
  rows: 5,
  autoGrow: false,
  noResize: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
  'update:focused': [focused: boolean]
  'click:control': [event: MouseEvent]
  'mousedown:control': [event: MouseEvent]
}>()

const attrs = useAttrs()
const slots = useSlots()
const fieldRef = ref<InstanceType<typeof VtTextField> | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const sizerRef = ref<HTMLTextAreaElement | null>(null)
const rowCount = ref(Number(props.rows))
const controlHeight = ref<number | undefined>()
let resizeObserver: ResizeObserver | undefined

const [value, setValue] = useControllableState<string | null>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next)
})
const displayValue = computed(() => value.value ?? '')
const forwardedSlots = computed(() => Object.keys(slots).filter((name) => name !== 'default'))
const rootClasses = computed(() => [
  'vt-textarea',
  { 'vt-textarea--no-resize': props.noResize || props.autoGrow }
])
const inputRows = computed(() => (props.autoGrow ? rowCount.value : props.rows))
const inputStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  if (props.autoGrow && controlHeight.value !== undefined) style.height = `${controlHeight.value}px`
  return style
})

const fieldProps = computed(() => {
  const {
    modelValue: _modelValue,
    defaultValue: _defaultValue,
    autoGrow: _autoGrow,
    rows: _rows,
    maxRows: _maxRows,
    noResize: _noResize,
    ...rest
  } = props
  return rest
})

function onModelUpdate(next: string | null) {
  setValue(next)
}

function numericRows(rows: number | string): number {
  const parsed = Number.parseFloat(String(rows))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

function baseControlHeight(field: Element): number {
  const fieldHeight = Number.parseFloat(getComputedStyle(field).minHeight)
  if (Number.isFinite(fieldHeight) && fieldHeight > 0) return fieldHeight

  const root = textareaRef.value?.closest('.vt-text-field')
  const tokenHeight = root
    ? Number.parseFloat(getComputedStyle(root).getPropertyValue('--vt-text-field-height'))
    : Number.NaN
  if (Number.isFinite(tokenHeight) && tokenHeight > 0) return tokenHeight

  // 与 text-field.css 的盒高一致：填充 48 / 38 / 30，plain / underlined 40 / 31 / 27
  const density = props.density ?? 'comfortable'
  return ['plain', 'underlined'].includes(props.variant ?? 'outlined')
    ? { default: 40, comfortable: 31, compact: 27 }[density]
    : { default: 48, comfortable: 38, compact: 30 }[density]
}

/**
 * 把纯加法的长度表达式逐段求和：`calc(var(--x) + 7px)` 里的 var 先取到宿主元素上解析
 * （getPropertyValue 返回的是未求值的 calc 文本，直接 parseFloat 只会拿到第一段的 0）。
 * 现有 `--vt-text-field-content-padding-*` 令牌都只有加法项，不处理减法 / 乘法。
 */
function sumAdditiveLengths(raw: string, host: Element): number {
  return raw
    .replace(/var\((--[\w-]+)(?:,\s*([^)]*))?\)/g, (_, name: string, fallback?: string) =>
      String(getComputedStyle(host).getPropertyValue(name).trim() || fallback || '0')
    )
    .split(/[+\-*/()\s]+/)
    .reduce((sum, part) => sum + (Number.parseFloat(part) || 0), 0)
}

function calculateInputHeight() {
  if (!props.autoGrow) return
  void nextTick(() => {
    const sizer = sizerRef.value
    const input = textareaRef.value
    const field = input?.closest('.vt-text-field__field')
    if (!sizer || !input || !field) return

    const style = getComputedStyle(sizer)
    const fontSize = Number.parseFloat(style.fontSize) || 16
    // Vuetify 不读 row-height，直接用计算出的 line-height
    const reportedLineHeight = Number.parseFloat(style.lineHeight)
    const lineHeight =
      Number.isFinite(reportedLineHeight) && reportedLineHeight > 4
        ? reportedLineHeight
        : fontSize * (Number.isFinite(reportedLineHeight) ? reportedLineHeight : 1.5)
    // Vuetify：字段内容上下内边距也算进自动增高（--v-field-padding-top + --v-input-padding-top + --v-field-padding-bottom）；
    // filled / solo 的令牌是 calc(...)，逐段求和
    const padding =
      sumAdditiveLengths(style.getPropertyValue('--vt-text-field-content-padding-top'), sizer) +
      sumAdditiveLengths(style.getPropertyValue('--vt-text-field-content-padding-bottom'), sizer)
    const minHeight = Math.max(
      numericRows(props.rows) * lineHeight + padding,
      baseControlHeight(field)
    )
    const maxRows =
      props.maxRows == null ? Number.POSITIVE_INFINITY : Number.parseFloat(String(props.maxRows))
    const maxHeight = Number.isFinite(maxRows)
      ? maxRows * lineHeight + padding
      : Number.POSITIVE_INFINITY
    const height = Math.max(minHeight, Math.min(sizer.scrollHeight, maxHeight))

    rowCount.value = Math.max(1, Math.floor((height - padding) / lineHeight))
    controlHeight.value = height
  })
}

watch(
  [
    value,
    () => props.rows,
    () => props.maxRows,
    () => props.autoGrow,
    () => props.density,
    () => props.variant
  ],
  () => {
    if (!props.autoGrow) {
      rowCount.value = numericRows(props.rows)
      controlHeight.value = undefined
      return
    }
    calculateInputHeight()
  },
  { flush: 'post', immediate: true }
)

watch(
  sizerRef,
  (sizer) => {
    resizeObserver?.disconnect()
    if (!sizer || typeof ResizeObserver === 'undefined') return
    resizeObserver = new ResizeObserver(calculateInputHeight)
    resizeObserver.observe(sizer)
  },
  { flush: 'post' }
)

onMounted(calculateInputHeight)
onBeforeUnmount(() => resizeObserver?.disconnect())

defineExpose({
  focus: () => fieldRef.value?.focus(),
  blur: () => fieldRef.value?.blur(),
  reset: () => fieldRef.value?.reset(),
  resetValidation: () => fieldRef.value?.resetValidation(),
  validate: (silent?: boolean) => fieldRef.value?.validate(silent) ?? Promise.resolve([]),
  inputRef: computed(() => textareaRef.value)
})
</script>

<template>
  <VtTextField
    ref="fieldRef"
    v-bind="{ ...fieldProps, ...attrs }"
    :class="rootClasses"
    :model-value="value"
    @update:model-value="onModelUpdate"
    @update:focused="emit('update:focused', $event)"
    @click:control="emit('click:control', $event)"
    @mousedown:control="emit('mousedown:control', $event)"
  >
    <template #default="{ props: inputProps }">
      <textarea ref="textareaRef" v-bind="inputProps" :rows="inputRows" :style="inputStyle" />
      <textarea
        v-if="autoGrow"
        ref="sizerRef"
        class="vt-text-field__input vt-textarea__sizer"
        :value="displayValue"
        :rows="1"
        readonly
        aria-hidden="true"
        tabindex="-1"
      />
    </template>
    <template v-for="name in forwardedSlots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps" />
    </template>
  </VtTextField>
</template>
