import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'
import { normalizeThemeColor } from './derive'

/** createVuetique 提供的全局状态（shallowReactive：整体替换 theme 触发更新） */
export interface VuetiqueState {
  /** 当前生效的自定义主题色；null = 内置默认主题（不注入任何令牌） */
  theme: string | null
  /** createVuetique 传入的初始主题；setTheme(null) 回到这里 */
  initialTheme: string | null
}

export const VUETIQUE_KEY: InjectionKey<VuetiqueState> = Symbol('vuetique')

export interface UseThemeReturn {
  /** 当前生效的自定义主题色；null 表示使用内置默认主题 */
  theme: ComputedRef<string | null>
  /** 运行时切换主题：传主题色立即全局生效；传 null 回到初始主题（未传则内置默认） */
  setTheme: (theme: string | null) => void
}

/**
 * 运行时主题切换。
 * 必须安装 createVuetique 插件后使用；没装插件时调用会抛错（带明确指引）。
 */
export function useTheme(): UseThemeReturn {
  const state = inject(VUETIQUE_KEY, null)
  if (!state) {
    throw new Error('[vuetique] 未安装插件：请在 main.ts 里 app.use(createVuetique())')
  }
  return {
    theme: computed(() => state.theme),
    setTheme(theme: string | null) {
      if (theme === null) {
        state.theme = state.initialTheme
        return
      }
      const normalized = normalizeThemeColor(theme)
      if (normalized === null) {
        console.warn(`[vuetique] 无效的主题色 "${String(theme)}"：仅支持 #rgb 与 #rrggbb，已忽略`)
        return
      }
      state.theme = normalized
    }
  }
}
