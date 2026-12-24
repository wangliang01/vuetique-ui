<script setup lang="ts">
/**
 * VtOtpInput —— 分格验证码输入（对齐 Vuetify 3.6.13 VOtpInput）。
 *
 * 行为以 Vuetify 源码为准：
 *   - 每格一个 <input maxlength="1">，autocomplete="one-time-code"，aria-label 为「label + 序号」；
 *   - type="number" 时 inputmode=numeric，且用 type=text + 逻辑模拟 number 输入（非数字直接拒绝）；
 *   - masked 时输入框改为 type=password（Vuetify 3.7.0 引入的 masked 语义；本仓库对齐的基线
 *     Vuetify 3.6.13 尚无 masked，此处按 3.7+ 行为实现）。
 *   - 输入后焦点前进到下一格；Backspace 清空当前格并回退一格，Delete 只清空当前格；
 *   - ArrowLeft / ArrowRight 在格子之间移动焦点，首尾循环；
 *   - 粘贴整段验证码一次性填入（number 类型下含非数字则忽略整段）；
 *   - 填满 length 格时触发 finish 事件，参数为拼接后的验证码。
 *
 * 与 VtFormField / VtForm（票据 34）协作：
 *   - id / required / disabled 默认继承 VtFormField 上下文，显式 prop 优先；
 *   - 字段内且未自带 errorMessages 时，rules 错误写入 field.ruleErrors，由 VtFormField 展示；
 *   - 注册到 VtForm，form.validate() / reset() / resetValidation() 统一驱动。
 */
import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  watch,
  type CSSProperties
} from 'vue'
import { useFormField, useVtId } from '@vuetique/core'
import VtProgressCircular from './VtProgressCircular.vue'
import { useForm, type FormRegistration } from './formContext'
import type { OtpInputProps } from './types'

defineOptions({ name: 'VtOtpInput', inheritAttrs: false })

const props = withDefaults(defineProps<OtpInputProps>(), {
  modelValue: undefined,
  length: 6,
  type: 'number',
  masked: false,
  divider: undefined,
  focusAll: false,
  label: '验证码',
  placeholder: undefined,
  autofocus: false,
  variant: 'outlined',
  density: 'comfortable',
  color: 'primary',
  loading: false,
  disabled: undefined,
  error: undefined,
  rules: () => [],
  errorMessages: () => [],
  validateOn: undefined,
  required: undefined,
  id: undefined
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:focused': [focused: boolean]
  finish: [value: string]
}>()

const attrs = useAttrs()
const field = useFormField()
const form = useForm()
const fallbackId = useVtId('vt-otp-input')

/* ---------- 基础状态 ---------- */
const fieldId = computed(() => props.id ?? field?.id.value ?? fallbackId)
const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)

const length = computed(() => {
  const parsed = Number(props.length)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0
})

/** 每格一个字符，空串表示未填；数组长度恒等于 length */
const cells = ref<string[]>([])
const focusIndex = ref(-1)
const isFocused = ref(false)

function distribute(text: string): string[] {
  const chars = text.split('')
  return Array.from({ length: length.value }, (_, i) => chars[i] ?? '')
}

/** 当前验证码（跳过空格子，与 Vuetify 的 model.join('') 一致） */
const value = computed(() => cells.value.join(''))
const isComplete = computed(() => length.value > 0 && cells.value.every((cell) => cell !== ''))

watch(
  () => props.modelValue,
  (next) => {
    const text = next == null ? '' : String(next)
    // 外部值与当前格子拼接结果一致（如父级回传本组件刚 emit 的值）时保留各格位置，
    // 否则按字符串重新分发到各格
    if (text === value.value && cells.value.length === length.value) return
    cells.value = distribute(text)
  },
  { immediate: true }
)

watch(length, () => {
  // length 变化时重排格子；缩短后剩余的验证码需要同步回外部
  commit(distribute(value.value))
})

function commit(next: string[]): void {
  const previous = value.value
  cells.value = next
  const text = next.join('')
  if (text !== previous) emit('update:modelValue', text)
}

/* ---------- 焦点 ---------- */
const inputRefs = ref<HTMLInputElement[]>([])

function setInputRef(el: unknown, index: number): void {
  if (el instanceof HTMLInputElement) inputRefs.value[index] = el
}

function focusCell(index: number): void {
  if (index < 0 || index >= length.value) return
  inputRefs.value[index]?.focus()
}

function focus(): void {
  focusCell(0)
}

function blur(): void {
  for (const el of inputRefs.value) el?.blur()
  if (flags.value.blur) void validate()
}

function isCellFocused(index: number): boolean {
  return (isFocused.value && props.focusAll) || focusIndex.value === index
}

/* ---------- 输入 / 键盘 / 粘贴 ---------- */
const inputType = computed(() => {
  if (props.masked) return 'password'
  return props.type === 'number' ? 'text' : props.type
})

/** number 类型下含非数字即为非法输入（与 Vuetify isValidNumber 一致） */
function isValidNumber(text: string): boolean {
  return props.type === 'number' && /[^0-9]/g.test(text)
}

function onInput(index: number, event: Event): void {
  const el = event.target as HTMLInputElement
  const raw = el.value
  if (isValidNumber(raw)) {
    // 拒绝非法输入：把输入框恢复成原来的值
    el.value = cells.value[index] ?? ''
    return
  }
  const next = cells.value.slice()
  if (raw.length > 1) {
    // 短信自动填充：一次填入整段验证码，从当前格开始依次铺开
    const chars = raw.split('')
    for (let i = 0; i < chars.length && index + i < length.value; i++) next[index + i] = chars[i]
    commit(next)
    el.value = next[index] ?? ''
    focusCell(Math.min(index + chars.length - 1, length.value - 1))
    return
  }
  next[index] = raw
  commit(next)
  el.value = next[index] ?? ''
  if (index + 1 !== length.value) focusCell(index + 1)
}

function onKeydown(index: number, event: KeyboardEvent): void {
  const key = event.key
  if (!['ArrowLeft', 'ArrowRight', 'Backspace', 'Delete'].includes(key)) return
  event.preventDefault()
  if (key === 'ArrowLeft') {
    focusCell(index - 1 < 0 ? length.value - 1 : index - 1)
    return
  }
  if (key === 'ArrowRight') {
    focusCell(index + 1 >= length.value ? 0 : index + 1)
    return
  }
  const next = cells.value.slice()
  next[index] = ''
  commit(next)
  if (key === 'Backspace' && index > 0) focusCell(index - 1)
}

function onPaste(event: ClipboardEvent): void {
  event.preventDefault()
  event.stopPropagation()
  const text = (event.clipboardData?.getData('Text') ?? '').trim().slice(0, length.value)
  if (!text) return
  if (isValidNumber(text)) return
  commit(distribute(text))
  focusCell(text.length - 1)
}

function onFocus(index: number, event: FocusEvent): void {
  isFocused.value = true
  focusIndex.value = index
  emit('update:focused', true)
  // 已有字符时选中，便于直接覆盖输入
  ;(event.target as HTMLInputElement | null)?.select()
}

function onBlur(): void {
  // 与 Vuetify 一致：格子之间切换焦点同样会先触发一次失焦
  isFocused.value = false
  focusIndex.value = -1
  emit('update:focused', false)
  // 与 VtTextField 一致：validateOn 含 blur（或 input）时失焦即校验
  if (flags.value.blur) void validate()
}

/* ---------- 完成事件 ---------- */
watch(value, (next) => {
  if (isComplete.value) emit('finish', next)
})

/* ---------- 校验（与 VtTextField / VtForm 语义一致） ---------- */
const internalErrorMessages = ref<string[]>([])
const isPristine = ref(true)

const flags = computed(() => {
  const raw = props.validateOn ?? form?.validateOn.value ?? 'input'
  const value = raw === 'lazy' ? 'input lazy' : raw
  const set = new Set(value.split(' '))
  return {
    blur: set.has('blur') || set.has('input'),
    input: set.has('input'),
    submit: set.has('submit'),
    lazy: set.has('lazy')
  }
})

function wrapInArray<T>(target: T | T[] | undefined | null): T[] {
  if (target == null) return []
  return Array.isArray(target) ? target : [target]
}

const errorMessagesProp = computed(() => wrapInArray(props.errorMessages))
const hasErrorMessagesProp = computed(() => errorMessagesProp.value.length > 0)

/** rules 错误是否交给外层 VtFormField 展示 */
const delegateToField = computed(() => Boolean(field) && !hasErrorMessagesProp.value)

const displayMessages = computed<string[]>(() => {
  if (hasErrorMessagesProp.value) return errorMessagesProp.value
  if (!isPristine.value) return internalErrorMessages.value
  return []
})

const isInvalid = computed(() => {
  if (props.error === true) return true
  if (hasErrorMessagesProp.value) return true
  if (!isPristine.value && internalErrorMessages.value.length > 0) return true
  if (props.error === false) return false
  return field?.invalid.value ?? false
})

const showDetails = computed(() => !delegateToField.value && displayMessages.value.length > 0)

/* ---------- 可访问性关联（与 VtTextField 一致） ---------- */
const messagesId = computed(() => `${fieldId.value}-messages`)

const describedBy = computed(() => {
  const ids: string[] = []
  if (showDetails.value) ids.push(messagesId.value)
  if (field?.describedBy.value) ids.push(field.describedBy.value)
  const attrDescribedBy = attrs['aria-describedby']
  if (typeof attrDescribedBy === 'string' && attrDescribedBy) ids.push(attrDescribedBy)
  const unique = [...new Set(ids.flatMap((id) => id.split(' ').filter(Boolean)))]
  return unique.length > 0 ? unique.join(' ') : undefined
})

async function validate(silent = false): Promise<string[]> {
  const results: string[] = []
  for (const rule of props.rules) {
    const handler = typeof rule === 'function' ? rule : () => rule
    const result = await handler(value.value)
    if (result === true) continue
    if (result !== false && typeof result !== 'string') {
      console.warn('[VtOtpInput] rules 必须返回 true / false / 字符串，已忽略：', result)
      continue
    }
    results.push(result || '')
    break
  }
  internalErrorMessages.value = results
  if (field?.ruleErrors && delegateToField.value && !silent) field.ruleErrors.value = results
  isPristine.value = silent
  return results
}

async function resetValidation(): Promise<void> {
  isPristine.value = true
  if (field?.ruleErrors && delegateToField.value) field.ruleErrors.value = []
  if (!flags.value.lazy) {
    await validate(true)
  } else {
    internalErrorMessages.value = []
  }
}

async function reset(): Promise<void> {
  commit(distribute(''))
  await nextTick()
  await resetValidation()
}

const registration: FormRegistration = {
  id: fieldId.value,
  validate,
  reset,
  resetValidation
}
onBeforeMount(() => form?.register(registration))
onBeforeUnmount(() => form?.unregister(registration.id))

onMounted(() => {
  if (!flags.value.lazy) void validate(true)
})

// 值变化即时校验（validateOn 含 input 时）
watch(value, () => {
  if (!flags.value.input) return
  void validate()
})

/* ---------- 颜色与原生属性 ---------- */
const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
const semanticColor = computed(() =>
  props.color && SEMANTIC_COLORS.includes(props.color) ? props.color : undefined
)
const rootStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color?.trim()
  if (!color || semanticColor.value) return undefined
  return { '--vt-otp-input-accent': color } as CSSProperties
})

/**
 * 原生属性分配（对齐 Vuetify filterInputAttrs）：
 *   - 根节点保留 id / data-* 与事件监听（点击等冒泡事件从格子冒泡到根）；
 *   - aria-describedby 已并入每格输入框的 describedBy，不再落到根节点或隐藏域；
 *   - 其余属性（name / form / autocomplete 等）落在隐藏域上，参与表单提交。
 */
const rootAttrs = computed(() => {
  const result: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(attrs)) {
    if (key === 'id' || key.startsWith('data-') || key.startsWith('on')) result[key] = val
  }
  return result
})

const hiddenAttrs = computed(() => {
  const result: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(attrs)) {
    if (key === 'class' || key === 'style' || key === 'id' || key === 'aria-describedby') continue
    if (key.startsWith('data-') || key.startsWith('on')) continue
    result[key] = val
  }
  return result
})

defineExpose({
  focus,
  blur,
  reset,
  resetValidation,
  validate,
  isFocused,
  value
})
</script>

<template>
  <div
    class="vt-otp-input"
    :class="[attrs.class, { 'vt-otp-input--divided': Boolean(divider) }]"
    :style="[attrs.style, rootStyle]"
    :id="fieldId"
    data-vt-part="otp-input"
    v-bind="rootAttrs"
    :data-variant="variant"
    :data-density="density"
    :data-color="semanticColor"
    :data-disabled="isDisabled ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    :data-focused="isFocused ? '' : undefined"
    :data-required="isRequired ? '' : undefined"
    :data-loading="loading ? '' : undefined"
  >
    <div class="vt-otp-input__content">
      <template v-for="(cell, index) in cells" :key="index">
        <span v-if="divider && index !== 0" class="vt-otp-input__divider">{{ divider }}</span>
        <div class="vt-otp-input__field" :data-focused="isCellFocused(index) ? '' : undefined">
          <input
            :ref="(el) => setInputRef(el, index)"
            class="vt-otp-input__input"
            :aria-label="`${label} ${index + 1}`"
            :aria-invalid="isInvalid ? 'true' : undefined"
            :aria-describedby="describedBy"
            :autofocus="index === 0 && autofocus"
            autocomplete="one-time-code"
            :disabled="isDisabled"
            :inputmode="type === 'number' ? 'numeric' : 'text'"
            maxlength="1"
            :placeholder="placeholder"
            :type="inputType"
            :value="cell"
            @input="onInput(index, $event)"
            @focus="onFocus(index, $event)"
            @blur="onBlur"
            @keydown="onKeydown(index, $event)"
            @paste="onPaste($event)"
          />
        </div>
      </template>
    </div>

    <input class="vt-otp-input__hidden" type="hidden" :value="value" v-bind="hiddenAttrs" />

    <div v-if="showDetails" class="vt-otp-input__details">
      <div :id="messagesId" class="vt-otp-input__messages" role="alert" aria-live="polite">
        <div v-for="(message, index) in displayMessages" :key="index" class="vt-otp-input__message">
          {{ message }}
        </div>
      </div>
    </div>

    <div v-if="loading" class="vt-otp-input__loader">
      <VtProgressCircular
        indeterminate
        size="24"
        width="2"
        :color="typeof loading === 'string' ? loading : undefined"
      />
    </div>
  </div>
</template>
