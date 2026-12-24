<script setup lang="ts">
/**
 * VtBtnToggle —— 按钮切换组（Vuetify VBtnToggle + VBtnGroup + Vuetique 默认主题 外观）。
 *
 * 无头分组在 BtnToggleRoot（单选 / 多选 / mandatory / max / disabled / 索引兜底）；
 * 组内按钮用 VtBtn（自动通过 useGroupItem 注册），组把 variant / density / color /
 * baseColor 与 flat 作为默认值传给子 VtBtn；样式见 styles/btn-toggle.css。
 */
import { computed, provide, ref } from 'vue'
import { BtnToggleRoot } from '@vuetique/core'
import { BtnToggleDefaultsKey } from './btnToggleContext'
import type { BtnToggleDensity, BtnToggleVariant } from './types'

defineOptions({ name: 'VtBtnToggle', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控值（v-model）。不传则为非受控 */
    modelValue?: unknown
    /** 非受控初始值 */
    defaultValue?: unknown
    multiple?: boolean
    /** true：始终保留一项；'force'：未选中时挂载后自动选第一项可用项 */
    mandatory?: boolean | 'force'
    /** multiple 模式下的最多可选数量 */
    max?: number
    disabled?: boolean
    /** 选中项附加的类名（与 Vuetify selectedClass 一致） */
    selectedClass?: string
    /** 按钮之间显示分隔线（对齐 Vuetify VBtnGroup divided） */
    divided?: boolean
    density?: BtnToggleDensity
    variant?: BtnToggleVariant
    /** 选中项使用的颜色（语义色或 CSS 颜色）；未选中项沿用 baseColor */
    color?: string
    /** 未选中项（及选中项未单独设置 color 时）使用的颜色 */
    baseColor?: string
    /** 根元素标签，默认 div */
    tag?: string
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
    multiple: false,
    mandatory: false,
    max: undefined,
    disabled: false,
    selectedClass: undefined,
    divided: false,
    density: 'default',
    variant: 'elevated',
    color: undefined,
    baseColor: undefined,
    tag: 'div'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

provide(BtnToggleDefaultsKey, {
  variant: computed(() => props.variant),
  density: computed(() => props.density),
  color: computed(() => props.color),
  baseColor: computed(() => props.baseColor),
  flat: computed(() => true)
})

const root = ref<{
  next: () => void
  prev: () => void
  select: (id: string, value?: boolean) => void
} | null>(null)

defineExpose({
  next: () => root.value?.next(),
  prev: () => root.value?.prev(),
  select: (id: string, value?: boolean) => root.value?.select(id, value)
})
</script>

<template>
  <BtnToggleRoot
    ref="root"
    v-bind="$attrs"
    :as="tag"
    :model-value="modelValue"
    :default-value="defaultValue"
    :multiple="multiple"
    :mandatory="mandatory"
    :max="max"
    :disabled="disabled"
    :selected-class="selectedClass"
    class="vt-btn-group vt-btn-toggle"
    :data-variant="variant"
    :data-density="density"
    :data-divided="divided ? '' : undefined"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </BtnToggleRoot>
</template>
