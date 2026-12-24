import { useId } from 'vue'

/**
 * SSR 安全的组件实例 id：`${prefix}-${vue useId}`。
 * 用来做 aria-controls / aria-activedescendant / aria-labelledby 的关联，
 * 服务端与客户端生成的 id 一致，不会 hydration mismatch。
 */
export function useVtId(prefix: string): string {
  return `${prefix}-${useId()}`
}
