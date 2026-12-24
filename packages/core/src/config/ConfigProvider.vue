<script setup lang="ts">
/**
 * VtConfigProvider —— 全局配置注入（对标 Reka ConfigProvider / Element Plus ConfigProvider）。
 *
 * 可嵌套：内层只覆盖它声明的字段，其余继承外层。
 * 默认渲染一个 display: contents 的包裹元素（只承载 dir 属性、不产生布局盒子）；
 * 需要真实盒子时用 `tag` 指定标签。
 */
import { computed, provide } from 'vue'
import { CONFIG_KEY, useConfig, type VuetiqueConfig, type VuetiqueLocale } from './context'

defineOptions({ name: 'VtConfigProvider' })

const props = withDefaults(
  defineProps<{
    /** 局部覆盖文案（与父级 locale 合并） */
    locale?: Partial<VuetiqueLocale>
    /** 文本方向 */
    dir?: 'ltr' | 'rtl'
    /** 浮层 z-index 基准值 */
    zIndex?: number
    /** 浮层默认传送容器（CSS 选择器或元素） */
    portalContainer?: string | HTMLElement | null
    /** 动态注入 <style> 时使用的 CSP nonce */
    nonce?: string
    /** 包裹元素标签名；默认 div + display: contents（不产生布局盒子） */
    tag?: string
  }>(),
  { tag: 'div' }
)

const parent = useConfig()

const merged = computed<VuetiqueConfig>(() => ({
  locale: { ...parent.value.locale, ...props.locale },
  dir: props.dir ?? parent.value.dir,
  zIndex: props.zIndex ?? parent.value.zIndex,
  portalContainer: props.portalContainer ?? parent.value.portalContainer,
  nonce: props.nonce ?? parent.value.nonce
}))

provide(CONFIG_KEY, merged)
</script>

<template>
  <component
    :is="tag"
    class="vt-config-provider"
    :dir="merged.dir"
    :style="{ display: 'contents' }"
  >
    <slot />
  </component>
</template>
