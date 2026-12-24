import type { InjectionKey } from 'vue'
import type { GroupContext } from '../../internal/group'

/** BtnToggleRoot / VtBtnToggle / VtBtn（组内）共用的分组上下文 */
export const BtnToggleKey: InjectionKey<GroupContext> = Symbol('vt-btn-toggle')
