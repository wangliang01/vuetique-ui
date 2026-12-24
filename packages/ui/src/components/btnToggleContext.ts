import type { ComputedRef, InjectionKey } from 'vue'
import type { BtnToggleDensity, BtnToggleVariant } from './types'

/**
 * VtBtnToggle 提供给组内 VtBtn 的视觉默认值（对齐 Vuetify VBtnGroup 的 provideDefaults）：
 * variant / density / color / baseColor 沿用组配置，flat 恒为 true（组内按钮无阴影）。
 */
export interface BtnToggleDefaults {
  variant: ComputedRef<BtnToggleVariant>
  density: ComputedRef<BtnToggleDensity>
  color: ComputedRef<string | undefined>
  baseColor: ComputedRef<string | undefined>
  flat: ComputedRef<boolean>
}

export const BtnToggleDefaultsKey: InjectionKey<BtnToggleDefaults> =
  Symbol('vt-btn-toggle-defaults')
