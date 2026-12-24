<script setup lang="ts">
/**
 * VtRadioGroup —— Vuetify 语义单选组：color / density / inline / direction / label / rules。
 *
 * 便利写法：<VtRadioGroup v-model="x" :options="[{ label, value, disabled? }]" />
 * 复合写法：<VtRadioGroup v-model="x"><VtRadio value="a" label="A" /></VtRadioGroup>
 *
 * 值由皮肤层持有（受控 / 非受控双模式），无头 RadioGroupRoot 只负责状态、键盘与 ARIA；
 * rules 与 VtForm / VtFormField 协作：校验错误写回字段上下文，由字段外壳展示。
 */
import {
  computed,
  nextTick,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useSlots,
  watch,
  type CSSProperties
} from 'vue'
import { RadioGroupRoot, useControllableState, useFormField, useVtId } from '@vuetique/core'
import VtRadio from './VtRadio.vue'
import type { RadioOption } from './types'
import { useForm, type FormRegistration, type FormRule } from './formContext'

defineOptions({ name: 'VtRadioGroup', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model）。不传则为非受控 */
    modelValue?: string
    /** 非受控初始值；空字符串表示未选 */
    defaultValue?: string
    /** 便利写法：带 options 时自动渲染 VtRadio，否则渲染默认插槽 */
    options?: RadioOption[]
    /** 组标签：渲染为可见标签，并作为 radiogroup 的可访问名称 */
    label?: string
    /** 语义色名或 CSS 颜色；不传则用 primary */
    color?: string
    /** 密度 */
    density?: 'default' | 'comfortable' | 'compact'
    /** 选项横向平铺（Vuetify inline）：只影响排布，方向键轴由 direction 决定 */
    inline?: boolean
    /** 排列方向：决定方向键用上下还是左右；默认纵向 */
    direction?: 'horizontal' | 'vertical'
    /** 不传则继承 FormField（否则 false）；显式传 false 可关闭继承 */
    disabled?: boolean
    /** 不传则继承 FormField（否则 false） */
    required?: boolean
    /** 强制标记为校验失败 */
    error?: boolean
    /** 表单字段名：传入后渲染隐藏 input（未选不提交，与原生 radio 一致） */
    name?: string
    /** 末尾继续按方向键是否回到第一项 */
    loop?: boolean
    /** 覆盖 FormField 分配的 id */
    id?: string
    /** 校验规则：返回 true 通过，返回字符串为错误文案 */
    rules?: FormRule[]
    /** 校验时机：input（默认）/ blur / lazy */
    validateOn?: string
    /** 最多展示几条错误 */
    maxErrors?: number | string
  }>(),
  {
    modelValue: undefined,
    defaultValue: '',
    options: undefined,
    label: undefined,
    color: undefined,
    density: 'default',
    inline: false,
    direction: undefined,
    // 显式 undefined：Boolean prop 未传默认会被转成 false，就分不清「没传（继承 FormField）」和「显式 false」
    disabled: undefined,
    required: undefined,
    error: undefined,
    name: undefined,
    loop: true,
    id: undefined,
    rules: () => [],
    validateOn: undefined,
    maxErrors: 1
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const attrs = useAttrs()
const slots = useSlots()
const field = useFormField()
const form = useForm()

const fallbackId = useVtId('vt-radio-group')
const fieldId = computed(() => props.id ?? field?.id.value ?? fallbackId)
const labelId = computed(() => `${fieldId.value}-label`)

const [value, setValue] = useControllableState<string>({
  prop: () => props.modelValue,
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next)
})

const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
const isRequired = computed(() => props.required ?? field?.required.value ?? false)

/** 生效方向：默认纵向，direction 显式指定时跟随；与 inline（CSS 排布）相互独立 */
const effectiveDirection = computed<'horizontal' | 'vertical'>(() => props.direction ?? 'vertical')

const semanticColors = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
const semanticColor = computed(() =>
  props.color && semanticColors.includes(props.color) ? props.color : undefined
)
const rootStyle = computed<CSSProperties | undefined>(() => {
  const color = props.color?.trim()
  if (!color || semanticColor.value) return undefined
  return {
    '--vt-radio-accent': color,
    '--vt-radio-accent-hover': color
  } as CSSProperties
})

const rootAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})

const hasGroupLabel = computed(() => Boolean(props.label) || Boolean(slots.label))
const labelSlotProps = computed(() => ({ label: props.label }))
const ariaLabelledby = computed(() => {
  if (hasGroupLabel.value) return labelId.value
  return attrs['aria-labelledby'] as string | undefined
})

/* ---------------- 校验（与 VtCheckbox / VtTextField 同语义） ---------------- */

const isPristine = ref(true)
const internalErrorMessages = ref<string[]>([])
const flags = computed(() => {
  let raw = props.validateOn ?? form?.validateOn.value ?? 'input'
  raw = raw || 'input'
  const value = raw === 'lazy' ? 'input lazy' : raw
  const set = new Set(value.split(' '))
  return {
    blur: set.has('blur') || set.has('input'),
    input: set.has('input'),
    lazy: set.has('lazy')
  }
})
const isValid = computed<boolean | null>(() => {
  if (props.error) return false
  if (!props.rules.length) return true
  if (isPristine.value) {
    return internalErrorMessages.value.length > 0 || flags.value.lazy ? null : true
  }
  return internalErrorMessages.value.length === 0
})
const isInvalid = computed(() => {
  if (isValid.value === false) return true
  if (props.error === false) return false
  return props.error ?? field?.invalid.value ?? false
})
const visibleError = computed(() => !isPristine.value && internalErrorMessages.value[0])

async function validate(silent = false): Promise<string[]> {
  const results: string[] = []
  try {
    const maxErrors = Number(props.maxErrors)
    const maxCount = Number.isFinite(maxErrors) ? Math.max(0, maxErrors) : 1
    for (const rule of props.rules) {
      if (results.length >= maxCount) break
      const handler = typeof rule === 'function' ? rule : () => rule
      const result = await handler(value.value)
      if (result === true) continue
      if (result !== false && typeof result !== 'string') {
        console.warn('[VtRadioGroup] rules 必须返回 true / false / 字符串，已忽略：', result)
        continue
      }
      results.push(result || '')
    }
    internalErrorMessages.value = results
    if (field?.ruleErrors && !silent) field.ruleErrors.value = results
    return results
  } finally {
    isPristine.value = silent
  }
}

async function resetValidation(): Promise<void> {
  isPristine.value = true
  if (field?.ruleErrors) field.ruleErrors.value = []
  if (!flags.value.lazy) await validate(true)
  else internalErrorMessages.value = []
}

let resetting = false
async function reset(): Promise<void> {
  resetting = true
  setValue('')
  await nextTick()
  await resetValidation()
  resetting = false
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
watch(value, (next) => {
  if (resetting || !flags.value.input) return
  if (next !== undefined) void validate()
})

function onFocusOut(event: FocusEvent) {
  const current = event.currentTarget as HTMLElement | null
  const next = event.relatedTarget as Node | null
  // 焦点仍在组内切换选项时不算失焦
  if (current && next && current.contains(next)) return
  if (flags.value.blur) void validate()
}

defineExpose({ reset, resetValidation, validate, isValid })
</script>

<template>
  <div
    class="vt-radio-group"
    :class="attrs.class"
    :style="[attrs.style, rootStyle]"
    :data-density="density"
    :data-color="semanticColor"
    :data-inline="inline ? '' : undefined"
    :data-direction="effectiveDirection"
    :data-disabled="isDisabled ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
  >
    <span v-if="hasGroupLabel" :id="labelId" class="vt-radio-group__label">
      <slot name="label" v-bind="labelSlotProps">{{ label }}</slot>
    </span>

    <RadioGroupRoot
      v-bind="rootAttrs"
      class="vt-radio-group__control"
      :model-value="value"
      :disabled="isDisabled"
      :required="isRequired"
      :invalid="isInvalid"
      :name="name"
      :orientation="effectiveDirection"
      :loop="loop"
      :id="fieldId"
      :aria-labelledby="ariaLabelledby"
      @update:model-value="setValue"
      @focusout="onFocusOut"
    >
      <slot>
        <VtRadio
          v-for="option in options"
          :key="option.value"
          :value="option.value"
          :disabled="option.disabled"
          :label="option.label"
        />
      </slot>
    </RadioGroupRoot>

    <span v-if="visibleError && !field" class="vt-radio-group__message" role="alert">
      {{ visibleError }}
    </span>
  </div>
</template>
