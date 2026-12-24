<script lang="ts">
/**
 * Primitive —— 无头组件渲染根元素的最小抽象（对标 Radix Primitive / Reka Primitive）。
 *
 *   - 默认渲染 `as` 指定的标签（默认 div）
 *   - `asChild` 时不渲染自己的元素，而是把全部属性 / 事件合并到唯一的子元素上
 *     （例：<SelectTrigger asChild><RouterLink .../></SelectTrigger>）
 *
 * 所有 attrs 都透传给真正渲染的元素（inheritAttrs: false）。
 *
 * 用 render 函数而不是模板：模板里的 `<slot />` 在父组件没传内容时会渲染注释占位，
 * 落到 `<input>` 这类空元素（void element）上，客户端 vdom 就多了一个子节点；
 * 而 SSR 对空元素不输出 children，hydration 会报 children mismatch。
 * 这里只在真有默认插槽时才传 children。
 */
import { defineComponent, h } from 'vue'
import Slot from './Slot'

export default defineComponent({
  name: 'VtPrimitive',
  inheritAttrs: false,
  props: {
    /** 把属性 / 事件合并到唯一子元素上，而不是渲染自己的元素 */
    asChild: { type: Boolean, default: false },
    /** 默认渲染的标签名（asChild 时忽略） */
    as: { type: String, default: 'div' }
  },
  setup(props, { attrs, slots }) {
    return () => {
      if (props.asChild) return h(Slot, attrs, slots)
      return h(props.as, attrs, slots.default ? slots.default() : undefined)
    }
  }
})
</script>
