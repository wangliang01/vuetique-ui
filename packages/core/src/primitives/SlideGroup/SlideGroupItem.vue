<script setup lang="ts">
/**
 * SlideGroupItem —— 无头滑动组子项（renderless，对齐 Vuetify VSlideGroupItem）。
 *
 * 向 SlideGroupRoot 注册自身（未传 value 时以索引为值），把选择状态与操作
 * 通过默认插槽作用域交给消费方：{ isSelected, select, toggle, selectedClass }。
 */
import { useGroupItem } from '../../internal/group'
import { SlideGroupKey } from './context'

defineOptions({ name: 'SlideGroupItem' })

const props = withDefaults(
  defineProps<{
    value?: unknown
    disabled?: boolean
    selectedClass?: string
  }>(),
  {
    value: undefined,
    disabled: false,
    selectedClass: undefined
  }
)

const { isSelected, select, toggle, selectedClass } = useGroupItem(props, SlideGroupKey)
</script>

<template>
  <slot
    :is-selected="isSelected"
    :select="select"
    :toggle="toggle"
    :selected-class="selectedClass"
  />
</template>
