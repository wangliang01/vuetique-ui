import { inject, type ComputedRef, type InjectionKey, type Ref } from 'vue'

/** 列表密度（对齐 Vuetify density：default / comfortable / compact） */
export type ListDensity = 'default' | 'comfortable' | 'compact'

/** 列表项行数（对齐 Vuetify lines：'one' 单行 / 'two' 双行 / 'three' 三行；false 不限制） */
export type ListLines = 'one' | 'two' | 'three' | false

/**
 * List 的跨层级上下文：列表根把选择 / 展开状态与尺寸配置 provide 出来，
 * 任意深度的列表项与分组自己 inject，不需要手抄 props。
 */
export interface ListContext {
  /** 选中项的 value 列表（受控 / 非受控统一后的值） */
  selected: ComputedRef<readonly unknown[]>
  /** 已展开分组的 value 列表 */
  opened: ComputedRef<readonly unknown[]>
  density: ComputedRef<ListDensity>
  lines: ComputedRef<ListLines>
  nav: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  color: ComputedRef<string | undefined>
  expandIcon: ComputedRef<string | undefined>
  collapseIcon: ComputedRef<string | undefined>
  /** 列表内是否存在 prepend 媒体（任意一项标记后为 true），用于分组缩进 */
  hasPrepend: Ref<boolean>
  /** 标记列表内存在 prepend（幂等，由列表项挂载时调用） */
  markPrepend: () => void
  /** 选中 / 取消选中（单选策略：一次只保留一个 value） */
  select: (value: unknown, selected: boolean, event?: Event) => void
  /** 展开 / 收起分组；展开子分组时自动展开其祖先分组 */
  open: (value: unknown, open: boolean, event?: Event) => void
  /** 注册分组及其父分组（用于展开时补全祖先链），返回注销函数 */
  registerGroup: (value: unknown, parent: unknown | undefined) => () => void
}

export const ListKey: InjectionKey<ListContext> = Symbol('vt-list')

/** 读取 List 上下文；不在 ListRoot 内时返回 null */
export function useListContext(): ListContext | null {
  return inject(ListKey, null)
}

/**
 * 分组上下文：ListGroup 提供，ListGroupActivator 与皮肤层读取。
 * 所有字段都是 ref / computed，分组状态变化时订阅方自动更新。
 */
export interface ListGroupContext {
  value: ComputedRef<unknown>
  title: ComputedRef<string | number | undefined>
  isOpen: ComputedRef<boolean>
  toggle: (event?: Event) => void
  /** 当前应显示的展开 / 收起图标（已按 isOpen 与分组 props / List 默认值解析） */
  toggleIcon: ComputedRef<string | undefined>
  subgroup: boolean
  /** header 元素的 id（activator 的 id 与 aria-labelledby 使用） */
  headerId: string
  /** 分组的 items 容器 id（activator 的 aria-controls 使用） */
  itemsId: string
  /** 供 activator 元素 v-bind 的属性（id / aria-expanded / aria-controls / onClick） */
  activatorProps: ComputedRef<Record<string, unknown>>
}

export const ListGroupKey: InjectionKey<ListGroupContext> = Symbol('vt-list-group')

/** 读取分组上下文；不在 ListGroup 内时返回 null */
export function useListGroupContext(): ListGroupContext | null {
  return inject(ListGroupKey, null)
}

/**
 * 分组 activator 上下文（只在 activator 子树内存在）。
 * 列表项据此判断自己是分组 header：点击不再触发选择，改为展开 / 收起；
 * 激活态跟随 isOpen，标题 / 展开图标取分组默认值。
 */
export interface ListGroupActivatorContext extends ListGroupContext {
  isGroupActivator: true
}

export const ListGroupActivatorKey: InjectionKey<ListGroupActivatorContext> =
  Symbol('vt-list-group-activator')

/** 读取 activator 上下文；不在 activator 子树内时返回 null */
export function useListGroupActivatorContext(): ListGroupActivatorContext | null {
  return inject(ListGroupActivatorKey, null)
}
