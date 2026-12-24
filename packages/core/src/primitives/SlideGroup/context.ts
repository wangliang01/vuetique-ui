import type { InjectionKey } from 'vue'
import type { GroupContext } from '../../internal/group'

export type SlideGroupDirection = 'horizontal' | 'vertical'
export type SlideGroupShowArrows = boolean | 'always' | 'desktop' | 'mobile'

/** SlideGroupRoot / SlideGroupItem 共用的分组上下文 */
export const SlideGroupKey: InjectionKey<GroupContext> = Symbol('vt-slide-group')
