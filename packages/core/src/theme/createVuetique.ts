import { effectScope, shallowReactive, watch, type App } from 'vue'
import { VUETIQUE_KEY, type VuetiqueState } from './context'
import { applyTheme } from './applyTheme'
import { normalizeThemeColor } from './derive'

export interface VuetiqueOptions {
  /** 主题主色（#rgb 或 #rrggbb）：自动派生亮 / 暗两套品牌令牌；不传 = 内置的 Vuetique 默认主题 */
  theme?: string
  /** 注入 <style data-vt-theme> 时使用的 CSP nonce */
  nonce?: string
}

/**
 * Vue 插件：app.use(createVuetique({ theme }))。
 *
 *   - provide 主题状态，供 useTheme() 读取 / 运行时 setTheme()
 *   - 传入 theme 时立即 applyTheme，并 watch 后续切换；不传则不注入任何样式，直接用默认皮肤 CSS 里的 Vuetique 默认主题
 *   - 默认样式（令牌 + 组件样式）在 @vuetique/ui 的 index.css 里，由消费方 import
 */
export function createVuetique(options: VuetiqueOptions = {}) {
  const initial = options.theme == null ? null : normalizeThemeColor(options.theme)
  if (options.theme != null && initial === null) {
    console.warn(
      `[vuetique] 无效的主题色 "${String(options.theme)}"：仅支持 #rgb 与 #rrggbb，已回退到内置默认主题`
    )
  }

  const state = shallowReactive<VuetiqueState>({ theme: initial, initialTheme: initial })
  let scope: ReturnType<typeof effectScope> | null = null

  return {
    install(app: App) {
      app.provide(VUETIQUE_KEY, state)
      applyTheme(state.theme, { nonce: options.nonce })

      scope = effectScope(true)
      scope.run(() => {
        watch(
          () => state.theme,
          (theme) => applyTheme(theme, { nonce: options.nonce })
        )
      })

      // 应用卸载时清掉注入的 <style>（Vue 3.5+ 提供 app.onUnmount）
      const onUnmount = (app as App & { onUnmount?: (cb: () => void) => void }).onUnmount
      onUnmount?.call(app, () => {
        scope?.stop()
        applyTheme(null)
      })
    }
  }
}
