const owners = new Set<symbol>()

const LOCK_CLASS = 'vt-scroll-lock'

/**
 * 锁定页面滚动。多个浮层同时打开时只锁一次，最后一个释放才解锁。
 *
 * 返回释放函数：重复调用安全，SSR 下是空操作。
 */
export function lockScroll(owner: symbol = Symbol('vt-scroll-lock')): () => void {
  if (typeof document === 'undefined') return () => {}
  owners.add(owner)
  document.documentElement.classList.add(LOCK_CLASS)
  let released = false
  return () => {
    if (released) return
    released = true
    owners.delete(owner)
    if (owners.size === 0) document.documentElement.classList.remove(LOCK_CLASS)
  }
}
