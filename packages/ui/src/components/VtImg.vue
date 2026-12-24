<script setup lang="ts">
/**
 * VtImg —— 图片（对齐 Vuetify VImg 的尺寸、裁切、加载与懒加载行为）。
 *
 * 结构与 Vuetify 一致：根元素复用 VtResponsive（sizer 撑起宽高比、内容层）；
 * img 绝对定位铺满 additional 层，默认 object-fit: contain，传 cover 改为 cover。
 *
 * 加载行为：
 *   - 默认懒加载：有 IntersectionObserver 时，进入视口后才渲染并加载 img；
 *   - eager：挂载后立即加载；环境不支持 IntersectionObserver 时同样降级为立即加载；
 *   - 未指定 aspect-ratio 时，加载完成后使用图片自然宽高比撑起 sizer；
 *   - 状态写到根的 data-state：idle / loading / loaded / error。
 *
 * SSR 首帧固定为 idle（不输出 img），保证与客户端 hydration 一致；挂载后再按上面规则加载。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import VtResponsive from './VtResponsive.vue'
import type { ImageSource } from './types'

defineOptions({ name: 'VtImg', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 图片地址：URL 字符串，或 { src, srcset, aspect } 对象 */
    src?: string | ImageSource
    /** 替代文本；存在时根元素同时作为 role="img" 并带 aria-label */
    alt?: string
    /** 按 cover 裁切铺满；默认 contain 完整显示 */
    cover?: boolean
    /** 宽高比（宽 / 高）；不传时加载完成后使用图片自然比例 */
    aspectRatio?: number | string
    /** 跳过懒加载，挂载后立即加载 */
    eager?: boolean
    /** 传给 img 的 srcset */
    srcset?: string
    /** 传给 img 的 sizes */
    sizes?: string
    /** object-position，控制裁切焦点 */
    position?: string
    width?: number | string
    height?: number | string
    maxWidth?: number | string
    maxHeight?: number | string
    minWidth?: number | string
    minHeight?: number | string
  }>(),
  { src: '', cover: false, eager: false }
)

const emit = defineEmits<{
  loadstart: [src: string]
  load: [src: string]
  error: [src: string]
}>()

type ImageState = 'idle' | 'loading' | 'loaded' | 'error'

const state = ref<ImageState>('idle')
const image = ref<HTMLImageElement | null>(null)
const currentSrc = ref('')
const naturalWidth = ref(0)
const naturalHeight = ref(0)
const responsive = ref<{ $el: Element } | null>(null)

let observer: IntersectionObserver | null = null
let started = false
let waitingForIntersection = false

/** 与 Vuetify normalisedSrc 一致：对象形式取 src / srcset / aspect，显式 aspect-ratio 优先 */
const normalisedSrc = computed(() => {
  const source = props.src
  const isObject = source != null && typeof source === 'object'
  return {
    src: (isObject ? source.src : source) || '',
    srcset: props.srcset || (isObject ? source.srcset : undefined),
    aspect: Number(props.aspectRatio || (isObject ? source.aspect : 0)) || 0
  }
})

/** 显式宽高比优先；没有时使用加载得到的自然宽高比（Vuetify pollForSize 的行为） */
const aspectRatio = computed(() => {
  if (normalisedSrc.value.aspect) return normalisedSrc.value.aspect
  if (naturalWidth.value > 0 && naturalHeight.value > 0) {
    return naturalWidth.value / naturalHeight.value
  }
  return 0
})

const renderImage = computed(() => state.value !== 'idle' && Boolean(normalisedSrc.value.src))

/** 与 Vuetify 一致：width="auto" 时用图片自然宽度换算像素 */
const resolvedWidth = computed(() => {
  if (props.width !== 'auto') return props.width
  return naturalWidth.value > 0 ? naturalWidth.value : undefined
})
const imgStyle = computed(() => (props.position ? { objectPosition: props.position } : undefined))

function startLoad() {
  if (started) return
  started = true
  waitingForIntersection = false
  const src = normalisedSrc.value.src
  if (!src) return
  state.value = 'loading'
  emit('loadstart', src)
}

function disconnectObserver() {
  observer?.disconnect()
  observer = null
}

function onLoadImage(event: Event) {
  const img = event.target as HTMLImageElement
  const src = img.currentSrc || img.src || normalisedSrc.value.src
  currentSrc.value = src
  naturalWidth.value = img.naturalWidth
  naturalHeight.value = img.naturalHeight
  state.value = 'loaded'
  emit('load', src)
}

function onErrorImage(event: Event) {
  const img = event.target as HTMLImageElement
  state.value = 'error'
  emit('error', img.currentSrc || img.src || normalisedSrc.value.src)
}

onMounted(() => {
  if (props.eager || typeof IntersectionObserver === 'undefined') {
    startLoad()
    return
  }
  waitingForIntersection = true
  observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    disconnectObserver()
    startLoad()
  })
  const root = responsive.value?.$el as Element | undefined
  if (root) observer.observe(root)
  else startLoad()
})

onBeforeUnmount(disconnectObserver)

watch(
  () => normalisedSrc.value.src,
  (src) => {
    // 与 Vuetify 一致：换图时保留旧自然尺寸，等新图 load 后再更新，避免容器高度瞬间塌陷
    currentSrc.value = ''
    if (!src) {
      state.value = 'idle'
      return
    }
    if (waitingForIntersection || !started) return
    state.value = 'loading'
    emit('loadstart', src)
  }
)

defineExpose({ currentSrc, image, state, naturalWidth, naturalHeight })
</script>

<template>
  <VtResponsive
    ref="responsive"
    v-bind="$attrs"
    class="vt-img"
    data-vt-part="img"
    :data-state="state"
    :data-cover="cover ? '' : undefined"
    :aspect-ratio="aspectRatio"
    :width="resolvedWidth"
    :height="height"
    :max-width="maxWidth"
    :max-height="maxHeight"
    :min-width="minWidth"
    :min-height="minHeight"
    :role="alt ? 'img' : undefined"
    :aria-label="alt"
  >
    <template #additional>
      <img
        v-if="renderImage"
        ref="image"
        v-show="state === 'loaded'"
        class="vt-img__img"
        :class="cover ? 'vt-img__img--cover' : 'vt-img__img--contain'"
        :src="normalisedSrc.src"
        :srcset="normalisedSrc.srcset"
        :sizes="sizes"
        :alt="alt"
        :style="imgStyle"
        @load="onLoadImage"
        @error="onErrorImage"
      />
    </template>
    <template v-if="$slots.default" #default>
      <slot />
    </template>
  </VtResponsive>
</template>
