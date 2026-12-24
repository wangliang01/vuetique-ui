<script setup lang="ts">
/**
 * VtRadio —— Vuetify 语义单选项：value / label / color / density / disabled。
 *
 * 无头 RadioGroupItem 负责选中态、roving tabindex 与方向键；圆点用 forceMount 的
 * RadioGroupIndicator 常驻渲染，按 data-state 用 CSS 显示内点。
 */
import { computed, useAttrs, useSlots, type CSSProperties } from 'vue'
import { RadioGroupIndicator, RadioGroupItem } from '@vuetique/core'

defineOptions({ name: 'VtRadio', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 选中时提交的值 */
    value: string
    /** 选项文案；也可改用 label 插槽 */
    label?: string
    /** 语义色名或 CSS 颜色；不传则继承所在组的颜色 */
    color?: string
    /** 密度；不传则继承所在组的密度 */
    density?: 'default' | 'comfortable' | 'compact'
    disabled?: boolean
  }>(),
  {
    label: undefined,
    color: undefined,
    density: undefined,
    disabled: false
  }
)

const attrs = useAttrs()
const slots = useSlots()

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

const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.label))
const labelSlotProps = computed(() => ({ label: props.label }))
</script>

<template>
  <RadioGroupItem
    v-bind="rootAttrs"
    class="vt-radio"
    :class="attrs.class"
    :style="[attrs.style, rootStyle]"
    :value="value"
    :disabled="disabled"
    :data-color="semanticColor"
    :data-density="density"
  >
    <RadioGroupIndicator force-mount class="vt-radio__indicator" aria-hidden="true">
      <svg
        class="vt-radio__svg"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          class="vt-radio__path-unchecked"
          stroke="currentColor"
          stroke-opacity=".4"
          stroke-width="2"
          d="M4 12a8 8 0 1 1 16 0 8 8 0 0 1-16 0Z"
        />
        <path
          class="vt-radio__path-checked"
          fill="#fff"
          stroke-width="5"
          d="M5.5 12a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Z"
        />
      </svg>
    </RadioGroupIndicator>
    <span v-if="hasLabel" class="vt-radio__label">
      <slot name="label" v-bind="labelSlotProps">{{ label }}</slot>
    </span>
    <slot v-else-if="slots.default" />
  </RadioGroupItem>
</template>
