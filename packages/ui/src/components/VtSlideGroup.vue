<script setup lang="ts">
/**
 * VtSlideGroup —— 滑动组（Vuetify VSlideGroup API + 默认皮肤）。
 *
 * 无头容器在 SlideGroupRoot（分组选择、溢出测量、滚动、键盘焦点、箭头）；
 * 这里补上默认皮肤的 .vt-slide-group 类名、默认箭头图标（默认主题: tabler chevron）
 * 与 RTL 图标对调。子项用 VtSlideGroupItem 包裹。
 */
import { computed, ref } from 'vue'
import {
  SlideGroupRoot,
  useConfig,
  type SlideGroupDirection,
  type SlideGroupShowArrows
} from '@vuetique/core'
import VtIcon from './VtIcon.vue'
import { VtFadeTransition } from './transitions'

defineOptions({ name: 'VtSlideGroup', inheritAttrs: false })

type FocusLocation = 'next' | 'prev' | 'first' | 'last'

const props = withDefaults(
  defineProps<{
    modelValue?: unknown
    defaultValue?: unknown
    multiple?: boolean
    mandatory?: boolean | 'force'
    max?: number
    disabled?: boolean
    selectedClass?: string
    centerActive?: boolean
    direction?: SlideGroupDirection
    showArrows?: SlideGroupShowArrows
    tag?: string
    prevIcon?: string
    nextIcon?: string
    prevLabel?: string
    nextLabel?: string
    mobileBreakpoint?: number | string
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
    multiple: false,
    mandatory: false,
    max: undefined,
    disabled: false,
    selectedClass: undefined,
    centerActive: false,
    direction: 'horizontal',
    showArrows: false,
    tag: 'div',
    prevIcon: '$prev',
    nextIcon: '$next',
    prevLabel: undefined,
    nextLabel: undefined,
    mobileBreakpoint: 1280
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const config = useConfig()
const isRtl = computed(() => config.value.dir === 'rtl')

/** 对齐 Vuetify 的 $prev / $next 别名（管理后台模板 icons.js 指向 tabler chevron） */
const resolvedPrevIcon = computed(() =>
  props.prevIcon === '$prev' ? 'tabler-chevron-left' : props.prevIcon
)
const resolvedNextIcon = computed(() =>
  props.nextIcon === '$next' ? 'tabler-chevron-right' : props.nextIcon
)

const root = ref<{
  selected?: unknown[]
  scrollTo: (location: 'prev' | 'next') => void
  focus: (location?: FocusLocation) => void
} | null>(null)

defineExpose({
  scrollTo: (location: 'prev' | 'next') => root.value?.scrollTo(location),
  focus: (location?: FocusLocation) => root.value?.focus(location),
  get selected() {
    return root.value?.selected
  }
})
</script>

<template>
  <SlideGroupRoot
    ref="root"
    v-bind="$attrs"
    class="vt-slide-group"
    :as="tag"
    :model-value="modelValue"
    :default-value="defaultValue"
    :multiple="multiple"
    :mandatory="mandatory"
    :max="max"
    :disabled="disabled"
    :selected-class="selectedClass"
    :center-active="centerActive"
    :direction="direction"
    :show-arrows="showArrows"
    :prev-label="prevLabel"
    :next-label="nextLabel"
    :mobile-breakpoint="mobileBreakpoint"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>

    <template #prev="prevProps">
      <slot name="prev" v-bind="prevProps">
        <VtFadeTransition>
          <VtIcon :icon="isRtl ? resolvedNextIcon : resolvedPrevIcon" />
        </VtFadeTransition>
      </slot>
    </template>

    <template #next="nextProps">
      <slot name="next" v-bind="nextProps">
        <VtFadeTransition>
          <VtIcon :icon="isRtl ? resolvedPrevIcon : resolvedNextIcon" />
        </VtFadeTransition>
      </slot>
    </template>
  </SlideGroupRoot>
</template>
