<script setup lang="ts">
/**
 * VtCardItem —— 卡片头部区（对齐 Vuetify VCardItem）。
 * 网格布局 prepend / content / append；content 区依次放 title、subtitle 与默认插槽。
 * title / subtitle 可用 props 或同名插槽；prepend / append 用插槽放置图标、头像或其他媒体。
 */
import { computed, useSlots } from 'vue'
import VtCardTitle from './VtCardTitle.vue'
import VtCardSubtitle from './VtCardSubtitle.vue'

defineOptions({ name: 'VtCardItem', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    title?: string | number
    subtitle?: string | number
    tag?: string
  }>(),
  { tag: 'div' }
)

const slots = useSlots()
const hasTitle = computed(() => props.title != null || Boolean(slots.title))
const hasSubtitle = computed(() => props.subtitle != null || Boolean(slots.subtitle))
</script>

<template>
  <component :is="tag" v-bind="$attrs" class="vt-card-item" data-vt-part="card-item">
    <div v-if="$slots.prepend" class="vt-card-item__prepend">
      <slot name="prepend" />
    </div>
    <div class="vt-card-item__content">
      <VtCardTitle v-if="hasTitle">
        <slot name="title">{{ title }}</slot>
      </VtCardTitle>
      <VtCardSubtitle v-if="hasSubtitle">
        <slot name="subtitle">{{ subtitle }}</slot>
      </VtCardSubtitle>
      <slot />
    </div>
    <div v-if="$slots.append" class="vt-card-item__append">
      <slot name="append" />
    </div>
  </component>
</template>
