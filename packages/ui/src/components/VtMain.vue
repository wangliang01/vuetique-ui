<script setup lang="ts">
/**
 * VtMain —— 页面主内容区（对齐 Vuetify VMain 的常用子集）。
 *
 * 根元素默认 <main> 并带 role="main"；scrollable 默认 true，与 默认主题页面用法对齐：
 * 开启时额外渲染 .vt-main__scroller，由内部滚动容器承接溢出（对齐 Vuetify VMain
 * 的 scrollable 结构），关闭时直接输出插槽。样式见 styles/layout.css。
 */
import { computed, useAttrs, type CSSProperties } from 'vue'
import { useLayoutContext, type LayoutSide } from './layoutContext'

defineOptions({ name: 'VtMain', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 内部滚动模式（默认 true）：根元素铺满布局，内容放进 .vt-main__scroller 纵向滚动 */
    scrollable?: boolean
    /** 根元素标签，默认 main */
    tag?: string
  }>(),
  { scrollable: true, tag: 'main' }
)

const attrs = useAttrs()

/** 用户传入的 role 优先；默认 main */
const role = computed(() => (typeof attrs.role === 'string' && attrs.role) || 'main')

/** 布局内非 temporary 抽屉占用的四向空间（对齐 Vuetify VMain 的 --v-layout-* 内边距） */
const layout = useLayoutContext()
const SIDES: LayoutSide[] = ['left', 'right', 'top', 'bottom']
const layoutStyle = computed<CSSProperties | undefined>(() => {
  const offsets = layout?.offsets.value
  if (!offsets) return undefined
  const style: Record<string, string> = {}
  for (const side of SIDES) style[`--vt-layout-${side}`] = `${offsets[side]}px`
  return style as CSSProperties
})
</script>

<template>
  <component
    :is="props.tag"
    class="vt-main"
    data-vt-part="main"
    :role="role"
    :data-scrollable="props.scrollable ? '' : undefined"
    :style="layoutStyle"
    v-bind="$attrs"
  >
    <div v-if="props.scrollable" class="vt-main__scroller" data-vt-part="main-scroller">
      <slot />
    </div>
    <slot v-else />
  </component>
</template>
