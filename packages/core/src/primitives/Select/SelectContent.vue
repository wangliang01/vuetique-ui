<script setup lang="ts">
/**
 * SelectContent —— 无头下拉浮层（role="listbox"）
 *
 *   - Portal：传送到 body / ConfigProvider 指定容器，逃出 overflow / transform 陷阱
 *   - Floating UI：定位在 trigger 下方，视口边缘自动 flip / shift，滚动时自动跟随
 *   - DismissableLayer：点外关闭、Esc 关闭（关闭后焦点还给 trigger），嵌套层只关最上层
 *   - pointerdown.prevent：鼠标点选项时焦点不离开 trigger（APG 无焦点移出模式）
 */
import { computed, ref, useAttrs, type StyleValue } from 'vue'
import { autoUpdate, flip, offset, shift, useFloating, type Placement } from '@floating-ui/vue'
import Portal from '../../internal/Portal.vue'
import { useDismissableLayer } from '../../internal/useDismissableLayer'
import { useSelectContext } from './context'

defineOptions({ name: 'SelectContent', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 首选弹出方向（空间不够时由 Floating UI 自动翻转） */
    placement?: Placement
    /** 浮层与 trigger 的间距：[mainAxis, crossAxis]（px） */
    offset?: number | [number, number]
  }>(),
  { placement: 'bottom-start', offset: 6 }
)

const context = useSelectContext()
const attrs = useAttrs()
const contentEl = ref<HTMLElement | null>(null)

const offsetMiddleware = computed(() =>
  Array.isArray(props.offset)
    ? offset({ mainAxis: props.offset[0], crossAxis: props.offset[1] ?? 0 })
    : offset(props.offset)
)

const { floatingStyles, placement } = useFloating(context.triggerEl, contentEl, {
  placement: () => props.placement,
  strategy: 'absolute',
  middleware: () => [offsetMiddleware.value, flip({ padding: 8 }), shift({ padding: 8 })],
  whileElementsMounted: autoUpdate
})

const side = computed(() => placement.value.split('-')[0])
const align = computed(() => placement.value.split('-')[1] ?? 'center')
const contentStyle = computed<StyleValue>(() => [floatingStyles.value, attrs.style as StyleValue])

useDismissableLayer({
  open: () => context.isOpen.value,
  content: contentEl,
  trigger: context.triggerEl,
  onDismiss: (reason) => {
    context.closeMenu()
    if (reason === 'escape') context.focusTrigger()
  }
})
</script>

<template>
  <Portal v-if="context.isOpen.value">
    <div
      v-bind="$attrs"
      ref="contentEl"
      :id="context.contentId"
      role="listbox"
      data-vt-part="select-content"
      data-state="open"
      :data-side="side"
      :data-align="align"
      :aria-labelledby="context.triggerId.value"
      :aria-multiselectable="context.multiple.value ? 'true' : undefined"
      :style="contentStyle"
      tabindex="-1"
      @pointerdown.prevent
      @mousedown.prevent
    >
      <slot />
    </div>
  </Portal>
</template>
