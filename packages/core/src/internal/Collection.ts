import { shallowRef, type Ref } from 'vue'

/**
 * 集合里的一项（SelectItem / 未来的 MenuItem、Tab 等共用）。
 * 字段都是 getter：item 自身的 props 变化（例如运行时切换 disabled）无需重新注册就生效。
 */
export interface CollectionItem {
  /** 稳定唯一标识（由 useVtId 生成），不依赖 value，重复 value 不会撞车 */
  id: string
  getValue: () => string
  /** typeahead 匹配用文本（不传时由组件回退到 value） */
  getTextValue: () => string
  getDisabled: () => boolean
  /** 项对应的 DOM 元素（滚动到可见、按 DOM 顺序排序用） */
  getElement: () => HTMLElement | null
}

export interface Collection<T extends CollectionItem = CollectionItem> {
  /** 当前已注册的项，顺序 = DOM 文档顺序（动态插入 / 重排后自动校正） */
  items: Ref<T[]>
  /** 注册一项，返回注销函数（在组件 onMounted / onBeforeUnmount 里调用） */
  register: (item: T) => () => void
  /** 按 id 取项 */
  find: (id: string | null) => T | undefined
}

function compareDomOrder(a: CollectionItem, b: CollectionItem): number {
  const elA = a.getElement()
  const elB = b.getElement()
  if (!elA || !elB || !elA.compareDocumentPosition) return 0
  if (elA === elB) return 0
  // DOCUMENT_POSITION_FOLLOWING (4)：b 在 a 之后 → a 排前面
  return elA.compareDocumentPosition(elB) & 4 ? -1 : 1
}

/**
 * 有序项注册表（对标 Radix / Reka 的 Collection）。
 * 用不可变数组替换触发更新（shallowRef），项的身份是对象引用而不是 value。
 */
export function useCollection<T extends CollectionItem = CollectionItem>(): Collection<T> {
  const items = shallowRef<T[]>([]) as Ref<T[]>

  function register(item: T): () => void {
    items.value = [...items.value, item].sort(compareDomOrder)
    return () => {
      items.value = items.value.filter((current) => current !== item)
    }
  }

  function find(id: string | null): T | undefined {
    if (id == null) return undefined
    return items.value.find((item) => item.id === id)
  }

  return { items, register, find }
}
