<script setup lang="ts">
/**
 * VtDateTimePicker —— 日期时间选择输入框（对齐 Vuexy 9.2.0 AppDateTimePicker：VtLabel + VtTextField + flatpickr）。
 *
 * - VtLabel 做外置标签（for 指向输入框），VtTextField 做输入外壳，默认插槽里放只读的 flatpickr 输入框；
 * - 点击输入框弹出日历，选中后把 flatpickr 按 dateFormat 格式化的字符串写回 v-model；
 *   config 原样透传给 flatpickr：enableTime / noCalendar / dateFormat / mode（multiple / range）/ disable / inline …
 * - config.inline 时不弹层，日历固定渲染在输入框下方（输入框只展示当前值）；
 * - 日历挂在 <body> 下：打开时把输入框最近祖先的 vt-theme-light / vt-theme-dark 主题类同步到日历容器。
 * 样式见 styles/date-time-picker.css（flatpickr 自带样式 + Vuexy 定制，颜色全部走 --vt-* 令牌）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch } from 'vue'
import flatpickr from 'flatpickr'
import type { Instance as FlatpickrInstance } from 'flatpickr/dist/types/instance'
import type { Hook, Options as FlatpickrOptions } from 'flatpickr/dist/types/options'
import { useVtId } from '@vuetique/core'
import VtLabel from './VtLabel.vue'
import VtTextField from './VtTextField.vue'
import type { TextFieldDensity, TextFieldVariant } from './types'

defineOptions({ name: 'VtDateTimePicker', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 当前值：flatpickr 按 dateFormat 格式化后的字符串（多选按 conjunction 拼接，区间为「起点 to 终点」） */
    modelValue?: string | null
    /** 外置标签文字（VtLabel，for 关联到输入框） */
    label?: string
    placeholder?: string
    variant?: TextFieldVariant
    density?: TextFieldDensity
    hideDetails?: boolean | 'auto'
    prefix?: string
    suffix?: string
    type?: string
    autofocus?: boolean
    counter?: boolean | number | string
    counterValue?: (value: string | null) => number | string
    persistentPlaceholder?: boolean
    persistentCounter?: boolean
    /** flatpickr 配置，原样透传（prevArrow / nextArrow 固定为内置箭头图标） */
    config?: FlatpickrOptions
  }>(),
  {
    modelValue: null,
    label: undefined,
    placeholder: undefined,
    variant: 'outlined',
    density: 'comfortable',
    hideDetails: 'auto',
    prefix: undefined,
    suffix: undefined,
    type: 'text',
    autofocus: false,
    counter: undefined,
    counterValue: undefined,
    persistentPlaceholder: false,
    persistentCounter: false,
    config: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:focused': [focused: boolean]
  'click:control': [event: MouseEvent]
  'mousedown:control': [event: MouseEvent]
  'click:clear': [event: Event]
}>()

const attrs = useAttrs()
const textFieldRef = ref<InstanceType<typeof VtTextField> | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const inlineRef = ref<HTMLDivElement | null>(null)
const isInline = computed(() => props.config?.inline === true)
const isCalendarOpen = ref(false)

const fallbackId = useVtId('vt-date-time-picker')
const elementId = computed(() => (typeof attrs.id === 'string' && attrs.id) || fallbackId)

/** 只属于 <input> 的原生属性给 flatpickr 的输入框；其余（clearable / rules / disabled…）全部交给 VtTextField */
const INPUT_ATTR_KEYS = new Set([
  'name',
  'autocomplete',
  'autocapitalize',
  'spellcheck',
  'inputmode',
  'min',
  'max',
  'step',
  'tabindex'
])

const flatpickerAttrs = computed(() => {
  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(attrs)) {
    if (INPUT_ATTR_KEYS.has(key)) rest[key] = value
  }
  return rest
})

const textFieldAttrs = computed(() => {
  const { class: _class, style: _style, id: _id, ...rest } = attrs
  return rest
})

/* ---------- flatpickr ---------- */
let fp: FlatpickrInstance | null = null
let themeObserver: MutationObserver | null = null

const arrowIcon = (d: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`

const PREV_ARROW = arrowIcon('M15 6l-6 6l6 6')
const NEXT_ARROW = arrowIcon('M9 6l6 6l-6 6')

const THEME_CLASSES = ['vt-theme-light', 'vt-theme-dark']

/**
 * 日历面板挂在 body 下：从触发元素往上找最近的 vt-theme-* / data-vt-theme 祖先，把对应主题类挂到日历容器。
 * onReady 在 flatpickr() 返回前同步触发，此时 fp 还没赋值，所以 hook 里要把 instance 传进来。
 */
function syncCalendarTheme(instance: FlatpickrInstance | null = fp) {
  const calendar = instance?.calendarContainer
  if (!calendar) return
  calendar.classList.remove(...THEME_CLASSES)
  const trigger = isInline.value ? inlineRef.value : inputRef.value
  const host = trigger?.closest('.vt-theme-dark, .vt-theme-light, [data-vt-theme]')
  const themeAttr = host?.getAttribute('data-vt-theme')
  if (host?.classList.contains('vt-theme-dark') || themeAttr === 'dark') {
    calendar.classList.add('vt-theme-dark')
  } else if (host?.classList.contains('vt-theme-light') || themeAttr === 'light') {
    calendar.classList.add('vt-theme-light')
  }
}

function toHooks(hook: Hook | Hook[] | undefined): Hook[] {
  return hook ? (Array.isArray(hook) ? hook : [hook]) : []
}

/** 组件自身的 hook 拼在用户 config 的 hook 后面（与 vue-flatpickr-component 的合并顺序一致） */
function buildOptions(): FlatpickrOptions {
  const user = props.config ?? {}
  const options: FlatpickrOptions = {
    ...user,
    prevArrow: PREV_ARROW,
    nextArrow: NEXT_ARROW,
    onChange: [...toHooks(user.onChange), (_dates, dateStr) => emit('update:modelValue', dateStr)],
    onOpen: [
      ...toHooks(user.onOpen),
      (_dates, _dateStr, instance) => {
        isCalendarOpen.value = true
        syncCalendarTheme(instance)
      }
    ],
    onClose: [
      ...toHooks(user.onClose),
      () => {
        isCalendarOpen.value = false
        void textFieldRef.value?.validate()
      }
    ],
    onReady: [...toHooks(user.onReady), (_dates, _dateStr, instance) => syncCalendarTheme(instance)]
  }
  if (props.modelValue && !user.defaultDate) options.defaultDate = props.modelValue
  return options
}

/** hook 键运行时不能交给 fp.set()（会重复注册回调） */
const HOOK_KEYS = [
  'onChange',
  'onClose',
  'onDayCreate',
  'onDestroy',
  'onKeyDown',
  'onMonthChange',
  'onOpen',
  'onParseConfig',
  'onReady',
  'onValueUpdate',
  'onYearChange',
  'onPreCalendarPosition'
]

// config 响应式变化（如动态改 disable 区间 / dateFormat）：同步给 flatpickr
watch(
  () => props.config,
  (next) => {
    if (!fp) return
    const safe: Record<string, unknown> = { ...next }
    for (const key of HOOK_KEYS) delete safe[key]
    fp.set(safe as FlatpickrOptions)
    syncCalendarTheme()
  },
  { deep: true }
)

// 外部改 v-model（清空、表单重置等）：同步回 flatpickr；与输入框值相同则跳过，避免和 onChange 互相触发
watch(
  () => props.modelValue,
  (value) => {
    if (!fp) return
    const next = value ?? ''
    if (next === fp.input.value) return
    fp.setDate(next, false)
  }
)

function onClear(event: Event) {
  nextTick(() => {
    emit('update:modelValue', '')
    emit('click:clear', event)
  })
}

onMounted(() => {
  const target = isInline.value ? inlineRef.value : inputRef.value
  if (!target) return
  fp = flatpickr(target as HTMLInputElement, buildOptions())
  // MutationObserver 回调会带 (mutations, observer) 参数，不能直接传 syncCalendarTheme
  themeObserver = new MutationObserver(() => syncCalendarTheme())
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-vt-theme']
  })
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
  themeObserver = null
  fp?.destroy()
  fp = null
})
</script>

<template>
  <div class="vt-date-time-picker" :class="attrs.class" :style="attrs.style">
    <VtLabel v-if="label" class="vt-date-time-picker__label" :for="elementId" :text="label" />

    <VtTextField
      v-bind="textFieldAttrs"
      ref="textFieldRef"
      :id="elementId"
      :model-value="modelValue"
      :variant="variant"
      :density="density"
      :hide-details="hideDetails"
      :prefix="prefix"
      :suffix="suffix"
      :autofocus="autofocus"
      :counter="counter"
      :counter-value="counterValue"
      :persistent-placeholder="persistentPlaceholder"
      :persistent-counter="persistentCounter"
      :active="isCalendarOpen"
      :dirty="isCalendarOpen"
      class="vt-date-time-picker__field"
      @update:focused="emit('update:focused', $event)"
      @click:control="emit('click:control', $event)"
      @mousedown:control="emit('mousedown:control', $event)"
      @click:clear="onClear"
    >
      <template #default="{ props: textFieldProps }">
        <div class="vt-date-time-picker__input-wrap">
          <!-- 弹层模式：只读输入框交给 flatpickr 绑定；focus / blur 走 VtTextField 插槽给的处理器，字段聚焦态与校验时机才准 -->
          <input
            v-if="!isInline"
            ref="inputRef"
            v-bind="flatpickerAttrs"
            :id="elementId"
            :placeholder="placeholder"
            :aria-describedby="textFieldProps['aria-describedby'] as string | undefined"
            :aria-invalid="textFieldProps['aria-invalid'] as boolean | 'true' | 'false' | undefined"
            :disabled="textFieldProps['disabled'] as boolean | undefined"
            :type="type"
            class="vt-date-time-picker__input"
            readonly
            v-on="{ focus: textFieldProps['onFocus'], blur: textFieldProps['onBlur'] }"
          />
          <!-- inline 模式：输入框只展示当前值，日历固定渲染在下方 -->
          <input
            v-else
            :id="elementId"
            :value="modelValue ?? ''"
            :placeholder="placeholder"
            :aria-describedby="textFieldProps['aria-describedby'] as string | undefined"
            :aria-invalid="textFieldProps['aria-invalid'] as boolean | 'true' | 'false' | undefined"
            :disabled="textFieldProps['disabled'] as boolean | undefined"
            :type="type"
            class="vt-date-time-picker__input"
            readonly
            v-on="{ focus: textFieldProps['onFocus'], blur: textFieldProps['onBlur'] }"
          />
        </div>
      </template>
    </VtTextField>

    <div v-if="isInline" ref="inlineRef" class="vt-date-time-picker__inline" />
  </div>
</template>
