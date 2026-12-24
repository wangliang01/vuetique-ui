<script setup lang="ts">
/**
 * VtRow —— 默认皮肤的栅格行（无头 RowRoot + .vt-row 类名）。
 *
 * props 与 Vuetify VRow 对齐：noGutters、dense、align、justify、alignContent、tag。
 * 默认 24px gutter（列左右各 12px、行上下各 -12px），样式见 styles/grid.css。
 */
import { RowRoot, type GridAlign, type GridAlignContent, type GridJustify } from '@vuetique/core'

defineOptions({ name: 'VtRow', inheritAttrs: false })

withDefaults(
  defineProps<{
    noGutters?: boolean
    dense?: boolean
    align?: GridAlign
    justify?: GridJustify
    alignContent?: GridAlignContent
    tag?: string
  }>(),
  { noGutters: false, dense: false, tag: 'div' }
)
</script>

<template>
  <RowRoot
    v-bind="$attrs"
    :as="tag"
    :no-gutters="noGutters"
    :dense="dense"
    :align="align"
    :justify="justify"
    :align-content="alignContent"
    class="vt-row"
  >
    <slot />
  </RowRoot>
</template>
