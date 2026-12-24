<script setup lang="ts">
/**
 * VtOverlay —— 浮层与遮罩容器（对齐 Vuetify VOverlay 的常用子集 + Vuetique 默认主题 遮罩外观）。
 *
 * 覆盖模板 / 组件用法：v-model 控制显隐、scrim（布尔或颜色）、persistent（Esc / 遮罩点击不关闭）、
 * zIndex（默认 2000，对齐 Vuetify VOverlay）、color 作为遮罩颜色、opacity（默认 0.32）、
 * absolute / contained 局部定位（不传送到 body）、contentClass。
 *
 * 无头行为复用内核：Portal 传送到 body（或 ConfigProvider.portalContainer），
 * useDismissableLayer 负责 Escape（浮层层栈保证只关最上层），
 * useControllableState 管受控 / 非受控开关。
 * 注意：Vuetify 的 VOverlay 本身没有 color 属性，这里按票据要求把它当作遮罩颜色（等价于 scrim 传字符串）。
 * 样式见 styles/navigation-drawer.css，只认 data-vt-part 钩子与 --vt-* 令牌。
 */
import { computed, ref, useAttrs, type CSSProperties } from 'vue'
import { Portal, useControllableState, useDismissableLayer } from '@vuetique/core'

defineOptions({ name: 'VtOverlay', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控开关（v-model）。不传时为非受控 */
    modelValue?: boolean
    /** 遮罩：false 不渲染；字符串作为遮罩颜色 */
    scrim?: boolean | string
    /** 点遮罩 / Esc 不关闭 */
    persistent?: boolean
    /** 层级，默认 2000（对齐 Vuetify VOverlay） */
    zIndex?: number | string
    /** 遮罩颜色（语义色名、CSS 颜色或 var(--*)）；优先级高于 scrim 字符串 */
    color?: string
    /** 遮罩不透明度，默认 0.32（对齐 Vuetify --v-overlay-opacity） */
    opacity?: number | string
    /** 相对最近定位祖先绝对定位（不传送） */
    absolute?: boolean
    /** 由父容器裁剪（不传送，局部定位） */
    contained?: boolean
    /** 附加到内容包裹元素的类名 */
    contentClass?: string
  }>(),
  {
    modelValue: undefined,
    scrim: true,
    persistent: false,
    zIndex: 2000,
    color: undefined,
    opacity: 0.32,
    absolute: false,
    contained: false,
    contentClass: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
  'click:outside': [event: MouseEvent]
}>()

const SEMANTIC_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'error']
const CSS_COLOR_RE = /^(#|var\(--|(rgb|hsl)a?\()/i

const attrs = useAttrs()

const [open, setOpen] = useControllableState<boolean>({
  prop: () => props.modelValue,
  defaultProp: false,
  onChange: (next) => emit('update:modelValue', next)
})

const contentEl = ref<HTMLElement | null>(null)

/** 语义色名映射到 --vt-color-* 令牌，其它按 CSS 颜色原样使用 */
function resolveColor(color: string | undefined): string | undefined {
  if (!color) return undefined
  const name = color.trim()
  if (SEMANTIC_COLORS.includes(name)) return `var(--vt-color-${name})`
  if (CSS_COLOR_RE.test(name)) return name
  // 命名色（black / white 等）由浏览器处理；不认识的语义名回退到令牌
  return `var(--vt-color-${name})`
}

const scrimColor = computed(() => {
  const raw =
    props.color ?? (typeof props.scrim === 'string' && props.scrim ? props.scrim : undefined)
  return resolveColor(raw)
})

const scrimStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  if (scrimColor.value) style.backgroundColor = scrimColor.value
  if (props.opacity !== undefined && props.opacity !== '') style.opacity = String(props.opacity)
  return style
})

const rootStyle = computed<CSSProperties>(() => ({
  zIndex: String(props.zIndex)
}))

/** 局部定位（absolute / contained）时不传送到 body，留在原地按最近定位祖先铺开 */
const local = computed(() => props.absolute || props.contained)

function close(): void {
  if (props.persistent) return
  setOpen(false)
}

function handleScrimClick(event: MouseEvent): void {
  if (props.persistent) return
  setOpen(false)
  emit('click:outside', event)
}

// Esc 关闭；遮罩点击由 scrim 自身的 click 处理（pointerdown 不重复关闭，避免受控模式重复 emit）
useDismissableLayer({
  open: () => open.value,
  content: contentEl,
  onDismiss: (reason) => {
    if (reason === 'escape') close()
  }
})

defineExpose({ contentEl, close })
</script>

<template>
  <Portal v-if="open" :disabled="local">
    <div
      v-bind="attrs"
      class="vt-overlay"
      data-vt-part="overlay"
      role="presentation"
      :data-state="open ? 'open' : 'closed'"
      :data-absolute="absolute ? '' : undefined"
      :data-contained="contained ? '' : undefined"
      :data-persistent="persistent ? '' : undefined"
      :style="rootStyle"
    >
      <div
        v-if="scrim"
        class="vt-overlay__scrim"
        data-vt-part="overlay-scrim"
        aria-hidden="true"
        :style="scrimStyle"
        @click="handleScrimClick"
      />
      <div
        ref="contentEl"
        class="vt-overlay__content"
        :class="contentClass"
        data-vt-part="overlay-content"
      >
        <slot :is-active="open" />
      </div>
    </div>
  </Portal>
</template>
