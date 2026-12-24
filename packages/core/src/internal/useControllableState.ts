import { computed, ref, type ComputedRef, type Ref } from 'vue'

export interface UseControllableStateOptions<T> {
  /** 受控值（来自 props）。返回 `undefined` 表示非受控 */
  prop: () => T | undefined
  /** 非受控时的初始值 */
  defaultProp: T
  /** 值发生变化时触发（受控 / 非受控都会调用） */
  onChange?: (value: T) => void
}

/**
 * 受控 / 非受控双模式状态（对标 Radix / Reka 的 useControllableState）。
 *
 *   - 传了受控 prop（非 undefined）：值以 prop 为准，变更只通过 onChange 通知外层
 *   - 没传：组件内部维护状态，onChange 依然调用
 *
 * 返回的读取值是 ComputedRef，写入走 setValue。
 */
export function useControllableState<T>(
  options: UseControllableStateOptions<T>
): [ComputedRef<T>, (value: T) => void] {
  const { prop, defaultProp, onChange } = options
  const uncontrolled = ref(defaultProp) as Ref<T>
  const isControlled = computed(() => prop() !== undefined)
  const value = computed<T>(() => (isControlled.value ? (prop() as T) : uncontrolled.value))

  function setValue(next: T): void {
    if (isControlled.value) {
      if (next !== prop()) onChange?.(next)
      return
    }
    if (next !== uncontrolled.value) {
      uncontrolled.value = next
      onChange?.(next)
    }
  }

  return [value, setValue]
}
