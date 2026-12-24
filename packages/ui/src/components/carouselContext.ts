import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { GroupContext } from '@vuetique/core'

/** 轮播项的 Group 上下文键（与 `useGroup` / `useGroupItem` 配对） */
export const carouselGroupKey: InjectionKey<GroupContext> = Symbol('vt-carousel-group')

/** 父级 `VtCarousel` 传给 `VtCarouselItem` 的过渡方向与挂载状态 */
export interface CarouselContext {
  /** 当前生效的过渡名（如 `vt-carousel-x-transition` / `vt-carousel-x-reverse-transition`） */
  transition: ComputedRef<string>
  /** 本次切换是否为反向（上一张 / 反向轮播） */
  isReversed: Ref<boolean>
  /** 轮播根是否已挂载；SSR 与首次挂载前禁用过渡，避免首屏闪烁 */
  isBooted: Ref<boolean>
}

export const carouselContextKey: InjectionKey<CarouselContext> = Symbol('vt-carousel-context')
