<script setup lang="ts">
/**
 * MenuContent —— 无头菜单浮层（0 行视觉 CSS）
 *
 *   - Portal：传送到 body / ConfigProvider 指定容器，逃出 overflow / transform 陷阱
 *   - Floating UI：按 placement 定位在触发器旁，视口边缘自动 flip / shift，滚动时自动跟随
 *     location-strategy="static" 时不写定位样式，交给 content-class 的 CSS（如 mega-menu）
 *   - DismissableLayer：点外关闭、Esc 关闭（Esc 时焦点还给触发器），嵌套层只关最上层
 *   - 不加 role="menu"：菜单内容可以是任意卡片 / 列表，与 Vuetify VMenu 保持一致
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { autoUpdate, flip, offset, shift, useFloating, type Placement } from '@floating-ui/vue'
import Portal from '../../internal/Portal.vue'
import { useDismissableLayer } from '../../internal/useDismissableLayer'
import { useMenuContext } from './context'

defineOptions({ name: 'MenuContent', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** Floating UI 首选方向（空间不够时自动翻转） */
    placement?: Placement
    /** 与触发器的间距：[mainAxis, crossAxis]（px） */
    offset?: number | [number, number]
    /** connected：跟随触发器定位；static：不写定位样式，交给 content-class 的 CSS */
    locationStrategy?: 'connected' | 'static'
  }>(),
  { placement: 'bottom-start', offset: 0, locationStrategy: 'connected' }
)

const context = useMenuContext()
const contentEl = ref<HTMLElement | null>(null)

// 内容由 Portal 在打开时挂载 / 关闭时卸载：把模板 ref 同步给 context（定位、点外关闭用）
watch(
  contentEl,
  (el) => {
    context.setContentEl(el)
  },
  { flush: 'sync' }
)

const offsetMiddleware = computed(() => {
  const value = props.offset
  return Array.isArray(value)
    ? offset({ mainAxis: value[0], crossAxis: value[1] ?? 0 })
    : offset(value)
})

const { floatingStyles, placement } = useFloating(context.triggerEl, contentEl, {
  open: () => context.isOpen.value,
  placement: () => props.placement,
  strategy: 'absolute',
  middleware: () => [offsetMiddleware.value, flip({ padding: 8 }), shift({ padding: 8 })],
  whileElementsMounted: autoUpdate
})

const side = computed(() => placement.value.split('-')[0])
const align = computed(() => placement.value.split('-')[1] ?? 'center')

const contentStyle = computed(() =>
  props.locationStrategy === 'static' ? undefined : floatingStyles.value
)

useDismissableLayer({
  open: () => context.isOpen.value,
  content: context.contentEl,
  trigger: context.triggerEl,
  onDismiss: (reason) => {
    context.closeMenu({ restoreFocus: reason === 'escape' })
  }
})

onBeforeUnmount(() => context.setContentEl(null))
</script>

<template>
  <Portal v-if="context.isOpen.value">
    <div
      v-bind="$attrs"
      ref="contentEl"
      :id="context.contentId"
      data-vt-part="menu-content"
      data-state="open"
      :data-side="side"
      :data-align="align"
      :data-placement="placement"
      :data-location-strategy="props.locationStrategy"
      :style="contentStyle"
      tabindex="-1"
      @click="context.handleContentClick"
      @keydown="context.handleContentKeydown"
      @mouseenter="context.handleContentEnter"
      @mouseleave="context.handleContentLeave"
    >
      <slot />
    </div>
  </Portal>
</template>
