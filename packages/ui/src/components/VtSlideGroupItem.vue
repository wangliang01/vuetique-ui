<script setup lang="ts">
/**
 * VtSlideGroupItem —— 滑动组子项（无头 SlideGroupItem 的皮肤壳，renderless）。
 * 默认插槽作用域：{ isSelected, select, toggle, selectedClass }。
 */
import { SlideGroupItem } from '@vuetique/core'

defineOptions({ name: 'VtSlideGroupItem', inheritAttrs: false })

withDefaults(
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
</script>

<template>
  <SlideGroupItem :value="value" :disabled="disabled" :selected-class="selectedClass">
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </SlideGroupItem>
</template>
