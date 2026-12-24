<script setup lang="ts">
/**
 * VtDialog —— 模态对话框（对齐 Vuetify VDialog 的常用子集 + Vuetique 默认主题 外观）。
 *
 * 覆盖 管理后台模板的实际用法：v-model / default-open、#activator 插槽（props 含 onClick）、
 * persistent（Esc / 外点不关闭，改为晃动提示）、scrollable、fullscreen、scrim（布尔或颜色）、
 * width / max-width / min-width / min-height、content-class、transition、retain-focus、z-index，
 * 以及 update:modelValue / click:outside / after-enter / after-leave 事件。
 *
 * 无头行为复用内核：Portal 传送到 body（或 ConfigProvider.portalContainer），
 * useDismissableLayer 做 Esc / 外点关闭（浮层层栈保证只关最上层），
 * useControllableState 管受控 / 非受控开关，lockScroll / getFocusableElements 复用共享底座。
 * 样式见 styles/dialog.css，只认 data-* 钩子与 --vt-* 令牌。
 */
import {
  computed,
  onBeforeUnmount,
  ref,
  useAttrs,
  watch,
  type ComponentPublicInstance,
  type CSSProperties
} from 'vue'
import {
  Portal,
  getFocusableElements,
  lockScroll,
  useControllableState,
  useDismissableLayer
} from '@vuetique/core'
import { toCssUnit } from '../utils/menu'

defineOptions({ name: 'VtDialog', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 受控开关（v-model）。不传时为非受控 */
    modelValue?: boolean
    /** 非受控初始状态 */
    defaultOpen?: boolean
    /** 遮罩：false 不渲染；字符串作为遮罩颜色 */
    scrim?: boolean | string
    /** 点遮罩 / Esc 不关闭（改为晃动提示） */
    persistent?: boolean
    /** 内容超高时由卡片正文区滚动 */
    scrollable?: boolean
    /** 全屏铺满 */
    fullscreen?: boolean
    /** 打开时把焦点圈在对话框内，关闭后归还给打开前的元素 */
    retainFocus?: boolean
    /** 过渡名（Vue <Transition> 的 name）；默认 scale 0.9 → 1 淡入 */
    transition?: string
    /** 附加到内容元素的类名 */
    contentClass?: string
    width?: number | string
    maxWidth?: number | string
    minWidth?: number | string
    minHeight?: number | string
    /** 层级，默认 2400（对齐 Vuetify VDialog） */
    zIndex?: number | string
  }>(),
  {
    modelValue: undefined,
    defaultOpen: false,
    scrim: true,
    persistent: false,
    scrollable: false,
    fullscreen: false,
    retainFocus: true,
    transition: 'vt-dialog-transition',
    contentClass: undefined,
    width: undefined,
    maxWidth: undefined,
    minWidth: undefined,
    minHeight: undefined,
    zIndex: 2400
  }
)

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
  'click:outside': [event: Event]
  'after-enter': []
  'after-leave': []
}>()

const [open, setOpen] = useControllableState<boolean>({
  prop: () => props.modelValue,
  defaultProp: props.defaultOpen,
  onChange: (next) => emit('update:modelValue', next)
})

const contentEl = ref<HTMLElement | null>(null)
/** 触发器元素：dismiss 层据此把「点在触发器上」排除在外，交给 activator 自己的 click 切换 */
const activatorEl = ref<HTMLElement | null>(null)
const rendered = ref(open.value)

/* ---------- 过渡期间保持挂载 ---------- */
watch(open, (value) => {
  if (value) rendered.value = true
})

/* ---------- 尺寸 ---------- */
const contentStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  const width = toCssUnit(props.width)
  const maxWidth = toCssUnit(props.maxWidth)
  const minWidth = toCssUnit(props.minWidth)
  const minHeight = toCssUnit(props.minHeight)
  if (width) style.width = width
  if (maxWidth) style.maxWidth = maxWidth
  if (minWidth) style.minWidth = minWidth
  if (minHeight) style.minHeight = minHeight
  return style
})

/* z-index 不接受长度单位：数字直接转字符串，其余按原样交给 CSS */
const rootStyle = computed<CSSProperties>(() => ({
  zIndex: String(props.zIndex)
}))

/* Vuetify 把非 prop 属性落在对话框内容元素上（aria-label / aria-labelledby 用于给对话框命名） */
const attrs = useAttrs()

const scrimStyle = computed<CSSProperties | undefined>(() =>
  typeof props.scrim === 'string' ? { background: props.scrim } : undefined
)

/* ---------- 遮罩 / Esc 关闭 ---------- */
const shake = ref(false)
let shakeTimer: ReturnType<typeof setTimeout> | undefined

function animateClick(): void {
  shake.value = false
  void contentEl.value?.offsetWidth // 强制重排，让同一动画可以连点重播
  shake.value = true
  clearTimeout(shakeTimer)
  shakeTimer = setTimeout(() => {
    shake.value = false
  }, 300)
}

useDismissableLayer({
  open: () => open.value,
  content: contentEl,
  trigger: activatorEl,
  onDismiss: (reason, event) => {
    if (reason === 'pointerdown') emit('click:outside', event)
    if (props.persistent) {
      animateClick()
      return
    }
    setOpen(false)
  }
})

/* ---------- 滚动锁定：共享底座按持有者计数，嵌套对话框各自持有一次 ---------- */
let releaseScroll: (() => void) | null = null

function lockScrollNow(): void {
  releaseScroll ??= lockScroll()
}

function unlockScrollNow(): void {
  releaseScroll?.()
  releaseScroll = null
}

/* ---------- 焦点：打开前记录、关闭后归还、retain-focus 圈定 ---------- */
let previouslyFocused: HTMLElement | null = null

function onFocusIn(event: FocusEvent): void {
  const content = contentEl.value
  if (!content || !open.value) return
  const target = event.target as Node | null
  if (!target || target === document || target === content || content.contains(target)) return
  const list = getFocusableElements(content)
  if (list.length === 0) {
    content.focus({ preventScroll: true })
    return
  }
  const first = list[0]
  const last = list[list.length - 1]
  if (event.relatedTarget === first) last.focus()
  else first.focus()
}

watch(
  [open, () => props.retainFocus],
  ([value, retain], old) => {
    if (typeof document === 'undefined') return
    const wasOpen = old?.[0] ?? false
    if (value && !wasOpen) {
      previouslyFocused = document.activeElement as HTMLElement | null
      lockScrollNow()
    } else if (!value && wasOpen) {
      unlockScrollNow()
    }
    if (value && retain) document.addEventListener('focusin', onFocusIn)
    else document.removeEventListener('focusin', onFocusIn)
    if (!value && wasOpen) {
      // 关闭动画期间先把焦点还回去，避免焦点留在已卸载的节点上（persistent 同样只能被显式关闭）
      previouslyFocused?.focus?.({ preventScroll: true })
      previouslyFocused = null
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('focusin', onFocusIn)
  clearTimeout(shakeTimer)
  unlockScrollNow()
})

/* ---------- 过渡钩子 ---------- */
function handleAfterEnter(): void {
  if (contentEl.value && !contentEl.value.contains(document.activeElement)) {
    contentEl.value.focus({ preventScroll: true })
  }
  emit('after-enter')
}

function handleAfterLeave(): void {
  rendered.value = false
  emit('after-leave')
}

/* ---------- 触发器 ---------- */
function setActivatorFromRef(el: Element | ComponentPublicInstance | null): void {
  activatorEl.value = el instanceof HTMLElement ? el : null
}

const activatorProps = computed(() => ({
  ref: setActivatorFromRef,
  onClick: (event: MouseEvent) => {
    if (event.defaultPrevented) return
    setOpen(!open.value)
  },
  'aria-haspopup': 'dialog',
  'aria-expanded': String(open.value)
}))

function toggle(): void {
  setOpen(!open.value)
}

defineExpose({ contentEl, toggle })
</script>

<template>
  <slot v-if="$slots.activator" name="activator" :props="activatorProps" :is-active="open" />

  <Portal v-if="rendered">
    <div
      class="vt-dialog"
      data-vt-part="dialog"
      :data-state="open ? 'open' : 'closed'"
      :data-fullscreen="fullscreen ? '' : undefined"
      :data-scrollable="scrollable ? '' : undefined"
      :data-persistent="persistent ? '' : undefined"
      :data-shake="shake ? '' : undefined"
      :style="rootStyle"
    >
      <div
        v-if="scrim && open"
        class="vt-dialog__scrim"
        data-vt-part="dialog-scrim"
        :style="scrimStyle"
      />

      <Transition
        :name="transition"
        appear
        @after-enter="handleAfterEnter"
        @after-leave="handleAfterLeave"
      >
        <div
          v-if="open"
          ref="contentEl"
          v-bind="attrs"
          class="vt-dialog__content"
          :class="contentClass"
          data-vt-part="dialog-content"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :style="contentStyle"
        >
          <slot />
        </div>
      </Transition>
    </div>
  </Portal>
</template>
