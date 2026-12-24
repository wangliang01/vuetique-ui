<script setup lang="ts">
/**
 * VtLayout —— 页面级布局容器（对齐 Vuetify VLayout / VApp 的布局壳子集）。
 *
 * 只提供容器、背景与高度链，不接管模板外壳的滚动逻辑：
 * - fullHeight：撑满视口高度（min-height: 100vh，支持 dvh 的环境升级为 100dvh）；
 * - overlay：固定定位覆盖整个视口（全屏页面 / 浮层内的布局）；
 * - hasBg：绘制页面背景与前景（--vt-color-background / --vt-color-on-background）。
 * 样式见 styles/layout.css。
 */
import { provideLayout } from './layoutContext'

defineOptions({ name: 'VtLayout', inheritAttrs: false })

provideLayout()

withDefaults(
  defineProps<{
    /** 撑满视口高度：min-height 100vh，支持 dvh 的环境升级为 100dvh */
    fullHeight?: boolean
    /** 固定定位覆盖整个视口（position: fixed; inset: 0） */
    overlay?: boolean
    /** 绘制页面背景与前景（--vt-color-background / --vt-color-on-background） */
    hasBg?: boolean
  }>(),
  { fullHeight: false, overlay: false, hasBg: false }
)
</script>

<template>
  <div
    class="vt-layout"
    data-vt-part="layout"
    :data-full-height="fullHeight ? '' : undefined"
    :data-overlay="overlay ? '' : undefined"
    :data-has-bg="hasBg ? '' : undefined"
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>
