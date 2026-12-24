<script setup lang="ts">
/**
 * IconBtn —— 模板里的图标按钮统一入口（原为 Vuetify 的 IconBtn alias → VBtn）。
 *
 * 这里是过渡期包装：把 Vuetify alias 的三个默认值（icon / color=default / variant=text）
 * 翻译到 VtBtn，并兼容 上游的 high-emphasis 颜色名。调用方继续按原写法传
 * size / color / variant / to / disabled / class / @click 以及嵌套的 VMenu / VTooltip。
 */
import { computed } from 'vue'
import { VtBtn } from '@vuetique/ui'

defineOptions({ name: 'IconBtn' })

const props = withDefaults(
  defineProps<{
    /** Vuetify alias 默认为 true；传字符串则直接渲染该图标 */
    icon?: boolean | string
    color?: string
    variant?: 'flat' | 'tonal' | 'outlined' | 'text' | 'elevated' | 'plain'
    size?: string | number
  }>(),
  {
    icon: true,
    color: 'default',
    variant: 'text',
    size: 'default'
  }
)

// Vuetify 的 high-emphasis 是自定义色名，VtBtn 只认 --vt-* 令牌；
// 转成 CSS 变量后 VtBtn 的自定义色分支会直接拿它做文字色（text 变体）。
const resolvedColor = computed(() => {
  if (props.color === 'high-emphasis') return 'var(--vt-color-text)'
  // 上游的 rgba(var(--vx-theme-on-surface), var(--vx-high-emphasis-opacity)) 等价于设计令牌里的正文色
  if (props.color.startsWith('rgba(var(--vx-theme-on-surface)')) return 'var(--vt-color-text)'
  return props.color
})
</script>

<template>
  <VtBtn v-bind="$attrs" :icon="icon" :color="resolvedColor" :variant="variant" :size="size">
    <slot />
  </VtBtn>
</template>
