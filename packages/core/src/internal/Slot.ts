import { Comment, Fragment, Text, cloneVNode, defineComponent, type VNode } from 'vue'

/** 展开插槽里的 Fragment / 注释 / 文本，找到第一个真正要渲染的元素 vnode */
function findFirstElement(nodes: unknown): VNode | undefined {
  if (!Array.isArray(nodes)) {
    const node = nodes as VNode | null | undefined
    if (!node || typeof node !== 'object') return undefined
    if (node.type === Fragment) return findFirstElement(node.children)
    if (node.type === Comment || node.type === Text) return undefined
    return node
  }
  for (const item of nodes) {
    const found = findFirstElement(item)
    if (found) return found
  }
  return undefined
}

/**
 * Slot —— asChild 的实现基础（对标 Radix Slot）。
 *
 * 把「落在本组件上的 attrs（class / style / data-* / aria-* / 事件）」合并进唯一的子元素：
 *   - class / style 合并
 *   - 同名事件（onClick 等）按 Vue 的 mergeProps 规则串成数组，两边都会执行
 *   - 其余属性由外层覆盖子元素同名属性
 *
 * 插槽经上一层 <slot /> 转发后会包一层 Fragment，这里会递归展开取第一个元素节点。
 * 只接受单个元素子节点；多元素是无法合并属性的用法错误，这里只取第一个。
 */
export default defineComponent({
  name: 'VtSlot',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () => {
      const child = findFirstElement(slots.default?.() ?? [])
      if (!child) return null
      return cloneVNode(child, attrs, true)
    }
  }
})
