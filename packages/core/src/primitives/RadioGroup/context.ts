import { inject, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import type { Collection } from '../../internal/Collection'

export type RadioGroupOrientation = 'horizontal' | 'vertical'

export interface RadioGroupContext {
  /** 当前选中的 value（受控 / 非受控统一后的值）；空字符串 = 未选 */
  value: Readonly<Ref<string>>
  disabled: Readonly<Ref<boolean>>
  required: Readonly<Ref<boolean>>
  orientation: Readonly<Ref<RadioGroupOrientation>>
  /** 是否循环（从最后一项 Right/Down 回到第一项） */
  loop: Readonly<Ref<boolean>>
  /** 已注册 radio 的有序集合（DOM 文档顺序） */
  collection: Collection
  /** 选中某个 value（点击 / 方向键共用） */
  select: (value: string) => void
  /** 方向键：从 fromId 出发移到下一个 / 上一个可用项、选中并聚焦它，返回是否移动成功 */
  move: (fromId: string, direction: 1 | -1) => boolean
}

export const RadioGroupKey: InjectionKey<RadioGroupContext> = Symbol('vt-radio-group')

export function useRadioGroupContext(): RadioGroupContext {
  const context = inject(RadioGroupKey)
  if (!context) {
    throw new Error('[vuetique] RadioGroup 子组件必须在 <RadioGroupRoot> 内部使用')
  }
  return context
}

/** 单个 radio 项向内部指示器提供的状态 */
export interface RadioGroupItemContext {
  checked: Readonly<Ref<boolean>>
  disabled: Readonly<Ref<boolean>>
}

export const RadioGroupItemKey: InjectionKey<RadioGroupItemContext> = Symbol('vt-radio-item')

export function useRadioGroupItemContext(): RadioGroupItemContext {
  const context = inject(RadioGroupItemKey)
  if (!context) {
    throw new Error('[vuetique] RadioGroupIndicator 必须在 <RadioGroupItem> 内部使用')
  }
  return context
}
