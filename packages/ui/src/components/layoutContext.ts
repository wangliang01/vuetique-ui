/**
 * 布局族内部上下文（皮肤层本地模块，不对外导出）。
 *
 * VtLayout 持有四向占用宽度；非 temporary 的 VtNavigationDrawer 向布局登记自己占用的边与宽度，
 * VtMain 读取后写入 --vt-layout-* 变量并作为内边距（对齐 Vuetify VLayout layoutItem 的语义：
 * 同一边取最大值，temporary 抽屉不占位）。
 */
import {
  inject,
  provide,
  shallowReactive,
  computed,
  type ComputedRef,
  type InjectionKey
} from 'vue'

export type LayoutSide = 'left' | 'right' | 'top' | 'bottom'

export interface LayoutItem {
  /** 占用的边；返回 undefined 表示不占位 */
  side: () => LayoutSide | undefined
  /** 占用宽度（CSS 长度），缺省视为 0 */
  size: () => string | undefined
}

export interface LayoutContext {
  register: (item: LayoutItem) => () => void
  offsets: ComputedRef<Record<LayoutSide, number>>
}

const LAYOUT_KEY: InjectionKey<LayoutContext> = Symbol('vt-layout')

export function provideLayout(): LayoutContext {
  const items = shallowReactive<LayoutItem[]>([])

  const offsets = computed<Record<LayoutSide, number>>(() => {
    const sizes: Record<LayoutSide, number> = { left: 0, right: 0, top: 0, bottom: 0 }
    for (const item of items) {
      const side = item.side()
      if (!side) continue
      const px = Number.parseFloat(item.size() ?? '0')
      if (Number.isFinite(px)) sizes[side] = Math.max(sizes[side], px)
    }
    return sizes
  })

  const context: LayoutContext = {
    offsets,
    register(item) {
      items.push(item)
      return () => {
        const index = items.indexOf(item)
        if (index >= 0) items.splice(index, 1)
      }
    }
  }

  provide(LAYOUT_KEY, context)
  return context
}

export function useLayoutContext(): LayoutContext | null {
  return inject(LAYOUT_KEY, null)
}
