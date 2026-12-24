<script setup lang="ts">
// VtCarouselItem：对齐 Vuetify 3.6.13 VCarouselItem（VWindowItem 子集）。
// 覆盖：value（或由 useGroupItem 自动按注册顺序取索引）、transition / reverse-transition（自定义名或 false 关闭）、
// eager 立即渲染、src / alt 直接包 VtImg（默认插槽作为 VtImg 的覆盖层内容），以及默认插槽。
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useGroupItem } from '@vuetique/core'
import VtImg from './VtImg.vue'
import { carouselContextKey, carouselGroupKey } from './carouselContext'

defineOptions({ name: 'VtCarouselItem', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 该项的值；不传时自动使用注册顺序索引 */
    value?: unknown
    /** 进入过渡：字符串为过渡名，false 关闭；不传用轮播默认过渡 */
    transition?: string | boolean
    /** 反向过渡（返回上一张 / reverse 时） */
    reverseTransition?: string | boolean
    /** 立即渲染（不等首次激活）；SSR 需要显示首张时使用 */
    eager?: boolean
    /** 可选图片地址；传入时用 VtImg 包裹默认插槽 */
    src?: string
    alt?: string
    cover?: boolean
    aspectRatio?: number | string
  }>(),
  {
    value: undefined,
    transition: undefined,
    reverseTransition: undefined,
    eager: false,
    src: undefined,
    alt: undefined,
    cover: false,
    aspectRatio: undefined
  }
)

const item = useGroupItem(props, carouselGroupKey, true)
const carousel = inject(carouselContextKey)
if (!carousel) {
  throw new Error('[vuetique] VtCarouselItem 必须在 VtCarousel 内使用')
}

const isBooted = ref(false)
onMounted(() => {
  isBooted.value = true
})

const active = item.isSelected
const hasBeenActive = ref(false)
watch(
  active,
  (value) => {
    if (value) hasBeenActive.value = true
  },
  { immediate: true }
)

// 懒渲染：eager 或曾经激活过才渲染 VtImg / 插槽
const hasContent = computed(() => props.eager || hasBeenActive.value || active.value)

const customTransition = computed(() =>
  carousel.isReversed.value ? props.reverseTransition : props.transition
)
const hasTransition = computed(() => {
  if (!(carousel.isBooted.value && isBooted.value)) return false
  return customTransition.value !== false
})
const transitionName = computed(() => {
  const custom = customTransition.value
  return typeof custom === 'string' ? custom : carousel.transition.value
})
</script>

<template>
  <Transition :name="transitionName" :css="hasTransition">
    <div
      v-show="active"
      v-bind="$attrs"
      class="vt-carousel-item"
      data-vt-part="carousel-item"
      :data-active="active ? '' : undefined"
    >
      <VtImg
        v-if="hasContent"
        :src="src"
        :alt="alt"
        :cover="cover"
        :eager="eager"
        :aspect-ratio="aspectRatio"
      >
        <slot />
      </VtImg>
    </div>
  </Transition>
</template>
