<script setup lang="ts">
/**
 * VtNavigationDrawer —— 导航抽屉（对齐 Vuetify VNavigationDrawer 的常用子集 + Vuetique 默认主题 外观）。
 *
 * 覆盖 管理后台模板的实际用法：v-model、temporary（默认收起，打开时挂 VtOverlay 遮罩）、
 * permanent（始终展开）、width（默认 256，对齐 Vuetify 默认值）、location（start / end / top / bottom，
 * 兼容 left / right 别名）、border（布尔或 'none' / '0' / 'thin' / 'md' / 'lg' / 'xl'）、
 * absolute、floating、scrim（透传给遮罩）、touchless（兼容 默认主题默认，无滑动手势，接受但无行为）、
 * elevation（0–24；不传时 temporary 打开为 8，对齐 管理后台模板 $navigation-drawer-temporary-elevation）、
 * order、persistent、zIndex。
 *
 * temporary 行为对齐 Vuetify VDialog 的焦点管理：打开时记录触发元素并把焦点移入抽屉，
 * Tab 焦点逃出时拉回（首尾循环），关闭后焦点归还给打开前的元素；Esc / 遮罩点击关闭（persistent 除外）。
 * 无头状态与浮层复用内核：useControllableState、useDismissableLayer（经 VtOverlay）、getFocusableElements。
 * 样式见 styles/navigation-drawer.css，只认 data-vt-part / data-* 钩子与 --vt-* 令牌。
 */
import { computed, nextTick, onBeforeUnmount, ref, useAttrs, watch, type CSSProperties } from 'vue'
import { getFocusableElements, useControllableState } from '@vuetique/core'
import { toCssUnit } from '../utils/menu'
import { useLayoutContext, type LayoutSide } from './layoutContext'
import VtOverlay from './VtOverlay.vue'

defineOptions({ name: 'VtNavigationDrawer', inheritAttrs: false })

type DrawerLocation = 'start' | 'end' | 'left' | 'right' | 'top' | 'bottom'
type DrawerBorder = boolean | number | string
type BorderKind = 'all' | 'none' | '0' | 'thin' | 'md' | 'lg' | 'xl'

const props = withDefaults(
  defineProps<{
    /** 受控开关（v-model）。不传时为非受控：permanent 或非 temporary 默认展开 */
    modelValue?: boolean
    /** 非受控初始状态；不传时按 permanent / temporary 推导 */
    defaultOpen?: boolean
    /** 临时抽屉：默认收起，打开时以遮罩浮层形式显示，带焦点管理 */
    temporary?: boolean
    /** 永久抽屉：始终展开，忽略 v-model 的关闭 */
    permanent?: boolean
    /** 抽屉宽度（数字按 px），默认 256（对齐 Vuetify）；top / bottom 时占满宽度 */
    width?: number | string
    /** 抽屉所在边，默认 start；left / right 作为 start / end 的别名 */
    location?: DrawerLocation
    /** 边框：true 四边细边框且无阴影；false 仅保留所在边的细边框；'none' 无边框；'0' 边框宽度 0 */
    border?: DrawerBorder
    /** 相对最近定位祖先绝对定位 */
    absolute?: boolean
    /** 浮动外观：去掉所有边框 */
    floating?: boolean
    /** temporary 遮罩：false 不渲染；字符串作为遮罩颜色 */
    scrim?: boolean | string
    /** 兼容 默认主题默认值；无滑动手势实现，接受但无行为 */
    touchless?: boolean
    /** 阴影档位 0–24；不传时 temporary 打开为 8，其余为 0 */
    elevation?: number | string
    /** 布局顺序（CSS order） */
    order?: number | string
    /** temporary 下 Esc / 遮罩点击不关闭 */
    persistent?: boolean
    /** temporary 遮罩层级，默认 2000 */
    zIndex?: number | string
  }>(),
  {
    modelValue: undefined,
    defaultOpen: undefined,
    temporary: false,
    permanent: false,
    width: 256,
    location: 'start',
    border: false,
    absolute: false,
    floating: false,
    scrim: true,
    touchless: false,
    elevation: undefined,
    order: undefined,
    persistent: false,
    zIndex: 2000
  }
)

const emit = defineEmits<{
  'update:modelValue': [open: boolean]
}>()

const attrs = useAttrs()

const normalizedLocation = computed<'start' | 'end' | 'top' | 'bottom'>(() => {
  switch (props.location) {
    case 'left':
      return 'start'
    case 'right':
      return 'end'
    case 'top':
    case 'bottom':
    case 'end':
      return props.location
    default:
      return 'start'
  }
})

const isTemporary = computed(() => props.temporary && !props.permanent)

/* ---------- 布局占位：非 temporary 抽屉向 VtLayout 登记占用的边与宽度 ---------- */
const layout = useLayoutContext()
if (layout) {
  const unregister = layout.register({
    side: () => {
      if (isTemporary.value) return undefined
      const location = normalizedLocation.value
      if (location !== 'start' && location !== 'end') return undefined
      return (location === 'start' ? 'left' : 'right') as LayoutSide
    },
    size: () => toCssUnit(props.width)
  })
  onBeforeUnmount(unregister)
}
const defaultOpen = props.defaultOpen ?? (props.permanent || !props.temporary)

const [openState, setOpen] = useControllableState<boolean>({
  prop: () => props.modelValue,
  defaultProp: defaultOpen,
  onChange: (next) => emit('update:modelValue', next)
})

/** 实际是否展开：permanent 始终展开，忽略 v-model 的关闭 */
const isOpen = computed(() => props.permanent || openState.value)

/* ---------- 边框 ---------- */
const borderKind = computed<BorderKind | undefined>(() => {
  const border = props.border
  if (border === false || border === undefined || border === null) return undefined
  if (border === true) return 'all'
  if (border === 0) return '0'
  if (typeof border === 'number') return undefined
  const tokens = border.trim().split(/\s+/)
  if (tokens.includes('none')) return 'none'
  if (tokens.includes('0')) return '0'
  if (tokens.includes('double')) return 'all'
  if (tokens.includes('xl')) return 'xl'
  if (tokens.includes('lg')) return 'lg'
  if (tokens.includes('md')) return 'md'
  if (
    tokens.includes('thin') ||
    tokens.includes('sm') ||
    tokens.includes('dashed') ||
    tokens.includes('dotted')
  ) {
    return 'thin'
  }
  return 'all'
})

/* ---------- 阴影 ---------- */
function parseElevation(value: number | string | undefined): number | undefined {
  if (value === undefined || value === '') return undefined
  const num = Number(value)
  if (!Number.isFinite(num)) return undefined
  const level = Math.max(0, Math.min(24, Math.round(num)))
  return level
}

const elevationLevel = computed(() => {
  const explicit = parseElevation(props.elevation)
  if (explicit !== undefined) return explicit
  return isTemporary.value && isOpen.value ? 8 : 0
})

/* ---------- 内联样式 ---------- */
const drawerStyle = computed<CSSProperties>(() => {
  const style: Record<string, string> = {}
  const location = normalizedLocation.value
  if (location === 'start' || location === 'end') {
    const width = toCssUnit(props.width)
    if (width) style.width = width
  }
  if (props.order !== undefined && props.order !== null && props.order !== '') {
    style.order = String(props.order)
  }
  style['--vt-navigation-drawer-elevation'] =
    elevationLevel.value > 0 ? `var(--vt-elevation-${elevationLevel.value})` : 'none'
  return style as CSSProperties
})

/* ---------- temporary：焦点进入抽屉 / 圈定 / 关闭后归还 ---------- */
const drawerEl = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null

function focusInside(): void {
  const drawer = drawerEl.value
  if (!drawer) return
  const focusables = getFocusableElements(drawer)
  const target = focusables[0] ?? drawer
  target.focus({ preventScroll: true })
}

function onFocusIn(event: FocusEvent): void {
  const drawer = drawerEl.value
  if (!drawer || !isTemporary.value || !isOpen.value) return
  const target = event.target as Node | null
  if (!target || target === document || target === drawer || drawer.contains(target)) return
  const focusables = getFocusableElements(drawer)
  if (focusables.length === 0) {
    drawer.focus({ preventScroll: true })
    return
  }
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (event.relatedTarget === first) last.focus()
  else first.focus()
}

watch(
  [isTemporary, isOpen],
  ([temporary, open], old) => {
    if (typeof document === 'undefined') return
    const wasActive = Boolean(old?.[0]) && Boolean(old?.[1])
    const active = temporary && open
    if (active && !wasActive) {
      previouslyFocused = document.activeElement as HTMLElement | null
      document.addEventListener('focusin', onFocusIn)
      // 等 Portal 完成「首帧内联 → 传送到 body」的二次渲染后再聚焦，
      // 否则节点被移动时焦点会丢失
      void nextTick(() => {
        void nextTick(() => {
          if (isTemporary.value && isOpen.value) focusInside()
        })
      })
    } else if (!active && wasActive) {
      document.removeEventListener('focusin', onFocusIn)
      previouslyFocused?.focus?.({ preventScroll: true })
      previouslyFocused = null
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.removeEventListener('focusin', onFocusIn)
})

/* ---------- 遮罩事件 ---------- */
function handleOverlayUpdate(next: boolean): void {
  if (props.permanent) return
  setOpen(next)
}

function toggle(): void {
  if (props.permanent) return
  setOpen(!openState.value)
}

defineExpose({ drawerEl, toggle })
</script>
<template>
  <!-- temporary：打开时以 VtOverlay 浮层呈现（遮罩 + Esc 关闭 + 焦点管理） -->
  <VtOverlay
    v-if="isTemporary && isOpen"
    :model-value="isOpen"
    :scrim="scrim"
    :persistent="persistent"
    :absolute="absolute"
    :z-index="zIndex"
    @update:model-value="handleOverlayUpdate"
  >
    <nav
      ref="drawerEl"
      v-bind="attrs"
      class="vt-navigation-drawer"
      data-vt-part="navigation-drawer"
      :data-state="isOpen ? 'open' : 'closed'"
      :data-location="normalizedLocation"
      :data-temporary="temporary ? '' : undefined"
      :data-permanent="permanent ? '' : undefined"
      :data-absolute="absolute ? '' : undefined"
      :data-floating="floating ? '' : undefined"
      :data-border="borderKind"
      :data-elevation="elevationLevel"
      tabindex="-1"
      :style="drawerStyle"
    >
      <div class="vt-navigation-drawer__content" data-vt-part="navigation-drawer-content">
        <slot />
      </div>
    </nav>
  </VtOverlay>

  <!-- 非 temporary：留在文档流中（默认展开，v-model 只切换显隐） -->
  <nav
    v-else-if="!isTemporary"
    v-show="isOpen"
    ref="drawerEl"
    v-bind="attrs"
    class="vt-navigation-drawer"
    data-vt-part="navigation-drawer"
    :data-state="isOpen ? 'open' : 'closed'"
    :data-location="normalizedLocation"
    :data-permanent="permanent ? '' : undefined"
    :data-absolute="absolute ? '' : undefined"
    :data-floating="floating ? '' : undefined"
    :data-border="borderKind"
    :data-elevation="elevationLevel"
    tabindex="-1"
    :style="drawerStyle"
  >
    <div class="vt-navigation-drawer__content" data-vt-part="navigation-drawer-content">
      <slot />
    </div>
  </nav>
</template>
