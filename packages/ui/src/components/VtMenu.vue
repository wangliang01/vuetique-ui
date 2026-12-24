<script setup lang="ts">
/**
 * VtMenu —— 默认皮肤菜单（Vuetify VMenu 词汇 + 默认主题外观）。
 *
 * 无头行为在 MenuRoot / MenuTrigger / MenuContent（@vuetique/core），这里做：
 *   - v-model ↔ MenuRoot open（受控 / 非受控）
 *   - activator：'parent' | 选择器 | 元素 | 组件实例（对齐 Vuetify activator），
 *     或 #activator="{ props, isActive }" 插槽，或完全受控（不传触发方式）
 *   - location / offset / location-strategy → Floating UI placement / offset
 *   - width / max-width / min-width → 浮层尺寸；content-class、class、style 与其余 attrs 落浮层
 *   - transition 透出 data-transition，菜单样式里只动 opacity / translate / scale 的 CSS 动画近似
 * 样式全在 menu.css：只用 --vt-* 语义令牌，状态样式只认 data-* 属性。
 */
import { computed, useAttrs } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import { MenuContent, MenuRoot, MenuTrigger } from '@vuetique/core'
import { parseMenuLocation, parseMenuOffset, toCssUnit } from '../utils/menu'
import type { MenuLocationStrategy } from './types'

defineOptions({ name: 'VtMenu', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控展开状态（v-model）。不传时为非受控 */
    modelValue?: boolean
    /** 触发器：'parent' | CSS 选择器 | HTMLElement | 组件实例 */
    activator?: string | HTMLElement | ComponentPublicInstance | null
    /** 弹出位置：对齐 Vuetify location（'bottom'、'bottom end'、'bottom center'、'top'、'start'、'end'…） */
    location?: string
    /** 与触发器的间距：数字 / "12px" / "12px 8px" / [mainAxis, crossAxis] */
    offset?: number | string | [number | string, number | string]
    width?: number | string
    maxWidth?: number | string
    minWidth?: number | string
    /** 附加到浮层的类名 */
    contentClass?: string
    /** 点击内容后关闭，默认 true */
    closeOnContentClick?: boolean
    openOnHover?: boolean
    openOnClick?: boolean
    openOnFocus?: boolean
    openDelay?: number
    closeDelay?: number
    disabled?: boolean
    /** 过渡：dialog-transition（默认）/ scale-transition / slide-x-transition / slide-y-transition / … */
    transition?: string
    /** connected 跟随触发器；static 不写定位样式，交给 content-class 的 CSS（如 mega-menu） */
    locationStrategy?: MenuLocationStrategy
  }>(),
  {
    // 显式 undefined：避免 Boolean prop 把未传的 v-model 转成 false，误判为「受控关闭」
    modelValue: undefined,
    activator: undefined,
    location: 'bottom',
    // 默认主题默认值：VMenu: { offset: '2px' }
    offset: 2,
    width: undefined,
    maxWidth: undefined,
    minWidth: undefined,
    contentClass: undefined,
    closeOnContentClick: true,
    openOnHover: false,
    openOnClick: undefined,
    openOnFocus: undefined,
    openDelay: 300,
    closeDelay: 250,
    disabled: false,
    transition: 'dialog-transition',
    locationStrategy: 'connected'
  }
)

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
}>()

const attrs = useAttrs()

const placement = computed(() => parseMenuLocation(props.location))
const menuOffset = computed(() => parseMenuOffset(props.offset))

const dimensionStyle = computed(() => {
  const style: Record<string, string> = {}
  const width = toCssUnit(props.width)
  const maxWidth = toCssUnit(props.maxWidth)
  const minWidth = toCssUnit(props.minWidth)
  if (width) style.width = width
  if (maxWidth) style.maxWidth = maxWidth
  if (minWidth) style.minWidth = minWidth
  return style
})
</script>

<template>
  <MenuRoot
    :open="modelValue"
    :disabled="disabled"
    :close-on-content-click="closeOnContentClick"
    :open-on-hover="openOnHover"
    :open-on-click="openOnClick"
    :open-on-focus="openOnFocus"
    :open-delay="openDelay"
    :close-delay="closeDelay"
    @update:open="emit('update:modelValue', $event)"
  >
    <template #default="{ open, activatorProps, closeMenu }">
      <MenuTrigger v-if="activator" :activator="activator" />
      <slot
        v-else-if="$slots.activator"
        name="activator"
        :props="activatorProps"
        :isActive="open"
      />

      <MenuContent
        v-bind="attrs"
        :placement="placement"
        :offset="menuOffset"
        :location-strategy="locationStrategy"
        :class="['vt-menu-content', contentClass]"
        :style="dimensionStyle"
        :data-transition="transition"
        :data-location="location"
      >
        <slot :isActive="open" :close="closeMenu" />
      </MenuContent>
    </template>
  </MenuRoot>
</template>
