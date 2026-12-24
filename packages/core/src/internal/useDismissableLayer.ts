import { watchEffect, type Ref } from 'vue'

export type DismissReason = 'escape' | 'pointerdown'

export interface DismissableLayerOptions {
  /** 层是否生效；不传 = 只要组件活着就生效。传入后可随 open 状态自动挂载 / 卸载监听 */
  open?: () => boolean
  /** 浮层内容元素：事件发生在它内部不算「外部」 */
  content: Ref<HTMLElement | null | undefined>
  /** 触发元素：事件发生在它上面不算「外部」（交给 trigger 自己的 click 处理开关） */
  trigger?: Ref<HTMLElement | null | undefined>
  /** 需要被关闭时的回调，reason 说明是谁触发的，event 是原始事件（供 click:outside 之类透传） */
  onDismiss: (reason: DismissReason, event: Event) => void
}

/**
 * 模块级浮层层栈：多个浮层同时打开时，点外 / Esc 只作用于最上层（先关内层）。
 * 每一层生效时入栈、失效时出栈。
 */
const layerStack: symbol[] = []

/**
 * 浮层关闭层（对标 Radix / Reka 的 DismissableLayer）。
 *
 * 在 document 上以捕获阶段监听 pointerdown 与 Escape：
 *   - pointerdown：目标既不在 content 也不在 trigger 内部 → onDismiss('pointerdown')
 *   - Escape：只有层栈最上层响应 → onDismiss('escape')，并 preventDefault
 *
 * 生命周期用 watchEffect 跟随 open()：生效时挂监听入栈，失效 / 作用域销毁时自动清理。
 * SSR 下 attach 遇到没有 document 会直接跳过。
 */
export function useDismissableLayer(options: DismissableLayerOptions): void {
  const token = Symbol('vt-layer')
  let attached = false

  const isTopmost = () => layerStack[layerStack.length - 1] === token

  function handlePointerDown(event: Event) {
    if (!isTopmost()) return
    const target = event.target as Node | null
    if (!target) return
    if (options.content.value?.contains(target)) return
    if (options.trigger?.value?.contains(target)) return
    options.onDismiss('pointerdown', event)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !isTopmost()) return
    event.preventDefault()
    options.onDismiss('escape', event)
  }

  function attach() {
    if (attached || typeof document === 'undefined') return
    attached = true
    layerStack.push(token)
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown, true)
  }

  function detach() {
    if (!attached) return
    attached = false
    document.removeEventListener('pointerdown', handlePointerDown, true)
    document.removeEventListener('keydown', handleKeyDown, true)
    const index = layerStack.indexOf(token)
    if (index >= 0) layerStack.splice(index, 1)
  }

  watchEffect((onCleanup) => {
    if (options.open && !options.open()) return
    attach()
    onCleanup(detach)
  })
}
