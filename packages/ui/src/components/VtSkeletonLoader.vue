<script setup lang="ts">
/**
 * VtSkeletonLoader —— 骨架屏（对齐 Vuetify VSkeletonLoader 的常用子集）。
 *
 * 覆盖：type（string | string[]，支持逗号与 `@N` 重复次数，结构表见 utils/skeleton.ts）、
 * loading（默认 false，无默认插槽时始终显示骨架）、boilerplate（关闭 shimmer 动画与加载语义）、
 * color（语义色或 CSS 颜色）、elevation、尺寸属性（height / width / min / max）、tag、loadingText。
 *
 * 语义对齐 Vuetify：isLoading = !slots.default || loading；非 boilerplate 时根节点带
 * role="alert" / aria-busy / aria-live="polite" / aria-label=loadingText。
 * 样式见 styles/skeleton-loader.css，只认 data-vt-part="skeleton" / "skeleton-bone" 与 data-type。
 */
import {
  computed,
  defineComponent,
  h,
  useSlots,
  type CSSProperties,
  type PropType,
  type VNode
} from 'vue'
import { generateSkeleton, type SkeletonNode } from '../utils/skeleton'

defineOptions({ name: 'VtSkeletonLoader', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 骨架类型或类型数组：avatar / heading / text / button / card / article / paragraph / table / list-item-* 等 */
    type?: string | string[]
    /** 加载中：true 强制显示骨架；不传默认插槽时始终显示骨架 */
    loading?: boolean
    /** 静态骨架：关闭 shimmer 动画，同时去掉加载语义（role / aria-*） */
    boilerplate?: boolean
    /** 语义色或任意 CSS 颜色，作为骨架底色 */
    color?: string
    /** 阴影档位 0–24 */
    elevation?: number | string
    /** 以下尺寸属性仅在显示骨架时生效（对齐 Vuetify useDimension） */
    height?: number | string
    width?: number | string
    minHeight?: number | string
    minWidth?: number | string
    maxHeight?: number | string
    maxWidth?: number | string
    /** 根节点标签 */
    tag?: string
    /** 加载提示的无障碍名称（aria-label） */
    loadingText?: string
  }>(),
  {
    type: 'ossein',
    loading: false,
    boilerplate: false,
    tag: 'div',
    loadingText: 'Loading'
  }
)

const slots = useSlots()

const SEMANTIC_COLORS = [
  'primary',
  'secondary',
  'success',
  'info',
  'warning',
  'danger',
  'error'
] as const

function isCssColor(value: string): boolean {
  return /^(#|var\(--|(rgb|hsl)a?\()/.test(value)
}

function toCssSize(value: number | string | undefined): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  return typeof value === 'number' ? `${value}px` : String(value)
}

function parseElevation(value: number | string | undefined): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const level = Number(value)
  return Number.isInteger(level) && level >= 0 && level <= 24 ? level : undefined
}

const isLoading = computed(() => !slots.default || props.loading)

const semanticColor = computed<string | undefined>(() => {
  const color = props.color
  return color && (SEMANTIC_COLORS as readonly string[]).includes(color) ? color : undefined
})

const rootStyle = computed<CSSProperties>(() => {
  const style: Record<string, string> = {}
  if (!isLoading.value) return style

  const color = props.color
  if (color && !semanticColor.value && isCssColor(color)) style.backgroundColor = color

  const dims: [string, number | string | undefined][] = [
    ['height', props.height],
    ['width', props.width],
    ['minHeight', props.minHeight],
    ['minWidth', props.minWidth],
    ['maxHeight', props.maxHeight],
    ['maxWidth', props.maxWidth]
  ]
  for (const [key, value] of dims) {
    const css = toCssSize(value)
    if (css) style[key] = css
  }

  const elevation = parseElevation(props.elevation)
  if (elevation) style.boxShadow = `var(--vt-elevation-${elevation})`

  return style as CSSProperties
})

const SkeletonBone = defineComponent({
  name: 'VtSkeletonBone',
  props: {
    node: { type: Object as PropType<SkeletonNode>, required: true }
  },
  setup(boneProps) {
    const renderNode = (node: SkeletonNode): VNode[] => {
      if (Array.isArray(node)) return node.flatMap(renderNode)
      return [
        h(
          'div',
          {
            class: 'vt-skeleton-loader__bone',
            'data-vt-part': 'skeleton-bone',
            'data-type': node.type
          },
          node.children.flatMap(renderNode)
        )
      ]
    }
    return () => renderNode(boneProps.node)
  }
})

const bones = computed(() => generateSkeleton(props.type))
</script>

<template>
  <component
    :is="tag"
    v-bind="$attrs"
    class="vt-skeleton-loader"
    data-vt-part="skeleton"
    :data-boilerplate="boilerplate || undefined"
    :data-color="semanticColor"
    :role="!boilerplate ? 'alert' : undefined"
    :aria-busy="!boilerplate ? isLoading : undefined"
    :aria-live="!boilerplate ? 'polite' : undefined"
    :aria-label="!boilerplate ? loadingText : undefined"
    :style="rootStyle"
  >
    <template v-if="isLoading">
      <SkeletonBone v-for="(bone, index) in bones" :key="index" :node="bone" />
    </template>
    <slot v-else />
  </component>
</template>
